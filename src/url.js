const dns = require('node:dns/promises');
const net = require('node:net');

const INVALID = 'That does not look like a valid media link.';
const MAX_LENGTH = 2048;
const ALLOWED_PORTS = new Set(['', '80', '443']);

function validateUrl(raw) {
  const text = String(raw ?? '').trim();
  if (text.length === 0 || text.length > MAX_LENGTH) throw new Error(INVALID);

  let url;
  try {
    url = new URL(text);
  } catch {
    throw new Error(INVALID);
  }

  const valid =
    (url.protocol === 'http:' || url.protocol === 'https:') &&
    !url.username &&
    !url.password &&
    ALLOWED_PORTS.has(url.port) &&
    url.hostname.includes('.');
  if (!valid) throw new Error(INVALID);
  return url;
}

function isPrivateIPv4(a, b, c) {
  return (
    a === 0 || // 0.0.0.0/8 ("This network")
    a === 10 || // 10.0.0.0/8 (Private)
    a === 127 || // 127.0.0.0/8 (Loopback)
    a >= 224 || // 224.0.0.0/4 Multicast & 240.0.0.0/4 Reserved/Broadcast
    (a === 100 && b >= 64 && b <= 127) || // 100.64.0.0/10 (CGNAT)
    (a === 169 && b === 254) || // 169.254.0.0/16 (Link-local / Metadata)
    (a === 172 && b >= 16 && b <= 31) || // 172.16.0.0/12 (Private)
    (a === 192 && b === 0 && c === 0) || // 192.0.0.0/24 (IETF Protocol Assignments)
    (a === 192 && b === 0 && c === 2) || // 192.0.2.0/24 (TEST-NET-1)
    (a === 192 && b === 168) || // 192.168.0.0/16 (Private)
    (a === 198 && (b === 18 || b === 19)) || // 198.18.0.0/15 (Benchmarking)
    (a === 198 && b === 51 && c === 100) || // 198.51.100.0/24 (TEST-NET-2)
    (a === 203 && b === 0 && c === 113) // 203.0.113.0/24 (TEST-NET-3)
  );
}

function parseIPv6(addr) {
  if (!net.isIPv6(addr)) return null;
  let normalized = addr.toLowerCase();
  const lastColon = normalized.lastIndexOf(':');
  if (lastColon !== -1 && normalized.includes('.')) {
    const ipv4Part = normalized.slice(lastColon + 1);
    if (!net.isIPv4(ipv4Part)) return null;
    const octets = ipv4Part.split('.').map(Number);
    const hi = ((octets[0] << 8) | octets[1]).toString(16);
    const lo = ((octets[2] << 8) | octets[3]).toString(16);
    normalized = `${normalized.slice(0, lastColon + 1)}${hi}:${lo}`;
  }
  const halves = normalized.split('::');
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = halves.length === 2 ? 8 - (left.length + right.length) : 0;
  if (missing < 0 || (halves.length === 1 && left.length !== 8)) return null;
  const parts = [...left, ...Array(missing).fill('0'), ...right];
  if (parts.length !== 8) return null;
  const groups = parts.map((p) => Number.parseInt(p, 16));
  if (groups.some((n) => !Number.isInteger(n) || n < 0 || n > 0xffff)) return null;
  return groups;
}

function isPrivateAddress(ip) {
  if (typeof ip !== 'string' || !ip.trim()) return true;
  // Strip optional brackets and IPv6 zone IDs (e.g. fe80::1%eth0)
  const cleaned = ip.trim().replace(/^\[|\]$/g, '').split('%')[0];
  if (!cleaned) return true;

  if (net.isIPv4(cleaned)) {
    const [a, b, c] = cleaned.split('.').map(Number);
    return isPrivateIPv4(a, b, c);
  }
  if (net.isIPv6(cleaned)) {
    const g = parseIPv6(cleaned);
    if (!g) return true;

    // ::/96 — unspecified (::), loopback (::1), and deprecated IPv4-compatible addresses
    if (g[0] === 0 && g[1] === 0 && g[2] === 0 && g[3] === 0 && g[4] === 0 && g[5] === 0) {
      return true;
    }
    // ::ffff:0:0/96 — IPv4-mapped IPv6 addresses
    if (g[0] === 0 && g[1] === 0 && g[2] === 0 && g[3] === 0 && g[4] === 0 && g[5] === 0xffff) {
      return isPrivateIPv4(g[6] >> 8, g[6] & 0xff, g[7] >> 8);
    }
    // ::ffff:0:0:0/96 — IPv4-translated IPv6 addresses (RFC 2765)
    if (g[0] === 0 && g[1] === 0 && g[2] === 0 && g[3] === 0 && g[4] === 0xffff && g[5] === 0) {
      return true;
    }
    // 64:ff9b::/96 (NAT64 well-known) and 64:ff9b:1::/48 (NAT64 local-use)
    if (g[0] === 0x0064 && g[1] === 0xff9b && (
      (g[2] === 0 && g[3] === 0 && g[4] === 0 && g[5] === 0) || g[2] === 0x0001
    )) {
      return true;
    }
    // 100::/64 — Discard-only prefix
    if (g[0] === 0x0100 && g[1] === 0 && g[2] === 0 && g[3] === 0) return true;
    // 2001:db8::/32 — Documentation
    if (g[0] === 0x2001 && g[1] === 0x0db8) return true;
    // 2002::/16 — 6to4 (check embedded IPv4 in groups 1 & 2)
    if (g[0] === 0x2002) {
      return isPrivateIPv4(g[1] >> 8, g[1] & 0xff, g[2] >> 8);
    }
    // fc00::/7 (Unique local), fe80::/10 (Link-local), fec0::/10 (Site-local), ff00::/8 (Multicast)
    if ((g[0] & 0xfe00) === 0xfc00) return true;
    if ((g[0] & 0xffc0) === 0xfe80) return true;
    if ((g[0] & 0xffc0) === 0xfec0) return true;
    if ((g[0] & 0xff00) === 0xff00) return true;
    return false;
  }
  return true;
}

async function assertPublicHost(hostname) {
  const host = String(hostname || '').replace(/^\[|\]$/g, '').split('%')[0];
  if (!host) throw new Error('Could not reach that link.');
  let addresses;
  try {
    addresses = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map((entry) => entry.address);
  } catch {
    throw new Error('Could not reach that link.');
  }
  if (!addresses.length) throw new Error('Could not reach that link.');
  if (addresses.some(isPrivateAddress)) throw new Error('That address is not allowed.');
}

module.exports = { validateUrl, assertPublicHost, isPrivateAddress };
