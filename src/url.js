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

function isPrivateAddress(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    );
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower.startsWith('::ffff:')) return isPrivateAddress(lower.slice(7));
    return lower === '::' || lower === '::1' || /^f[cd]/.test(lower) || /^fe[89ab]/.test(lower) || lower.startsWith('ff');
  }
  return true;
}

async function assertPublicHost(hostname) {
  const host = hostname.replace(/^\[|\]$/g, '');
  let addresses;
  try {
    addresses = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map((entry) => entry.address);
  } catch {
    throw new Error('Could not reach that link.');
  }
  if (addresses.some(isPrivateAddress)) throw new Error('That address is not allowed.');
}

module.exports = { validateUrl, assertPublicHost, isPrivateAddress };
