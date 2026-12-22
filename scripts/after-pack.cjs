const fs = require('node:fs');
const path = require('node:path');
const ResEdit = require('resedit');

function assertPackagedBinary(binPath, minBytes, label) {
  let stat;
  try {
    stat = fs.statSync(binPath);
  } catch {
    throw new Error(`Missing bundled ${label} in packaged output (${binPath}). Run "npm run fetch-binaries" first.`);
  }
  if (!stat.isFile() || stat.size < minBytes) {
    throw new Error(`Bundled ${label} in packaged output looks invalid (${stat.size} bytes): ${binPath}`);
  }
  const fd = fs.openSync(binPath, 'r');
  try {
    const header = Buffer.alloc(2);
    fs.readSync(fd, header, 0, 2, 0);
    if (header[0] !== 0x4d || header[1] !== 0x5a) {
      throw new Error(`Bundled ${label} in packaged output is not a valid PE executable: ${binPath}`);
    }
  } finally {
    fs.closeSync(fd);
  }
}

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return;

  // Verify bundled runtime binaries exist inside packaged resources/bin
  const packagedBinDir = path.join(context.appOutDir, 'resources', 'bin');
  assertPackagedBinary(path.join(packagedBinDir, 'yt-dlp.exe'), 5 * 1024 * 1024, 'yt-dlp.exe');
  assertPackagedBinary(path.join(packagedBinDir, 'ffmpeg.exe'), 20 * 1024 * 1024, 'ffmpeg.exe');

  const productName = context.packager.appInfo.productName;
  const version = context.packager.appInfo.version || '1.0.0';
  const exePath = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.exe`);
  const iconPath = path.resolve(context.packager.projectDir, 'build', 'icon.ico');

  if (!fs.existsSync(exePath)) {
    throw new Error(`Expected packaged executable not found: ${exePath}`);
  }
  if (!fs.existsSync(iconPath)) {
    throw new Error(`App icon missing at ${iconPath}`);
  }

  const data = fs.readFileSync(exePath);
  const exe = ResEdit.NtExecutable.from(data, { ignoreCert: true });
  const res = ResEdit.NtExecutableResource.from(exe);

  // Replace existing icon group(s) with our multi-size blue Mainframe icon
  const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(iconPath));
  const existingGroups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  const targetGroups = existingGroups.length
    ? existingGroups.map((g) => ({ id: g.id, lang: g.lang }))
    : [{ id: 1, lang: 1033 }];

  for (const { id, lang } of targetGroups) {
    ResEdit.Resource.IconGroupEntry.replaceIconsForResource(
      res.entries,
      id,
      lang,
      iconFile.icons.map((item) => item.data)
    );
  }

  // Update PE version metadata so Task Manager & Properties show Mainframe
  let embeddedVersion = version;
  const viList = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
  if (viList.length > 0) {
    const vi = viList[0];
    const parts = version.split('.').map((n) => parseInt(n, 10) || 0);
    while (parts.length < 4) parts.push(0);
    embeddedVersion = parts.slice(0, 4).join('.');
    const lang = vi.getAllLanguagesForStringValues()[0] || { lang: 1033, codepage: 1200 };
    vi.setFileVersion(parts[0], parts[1], parts[2], parts[3], lang.lang);
    vi.setProductVersion(parts[0], parts[1], parts[2], parts[3], lang.lang);
    vi.setStringValues(lang, {
      ProductName: productName,
      FileDescription: productName,
      InternalName: productName,
      OriginalFilename: `${context.packager.appInfo.productFilename}.exe`,
      CompanyName: 'FORXY',
      LegalCopyright: 'Mainframe',
    });
    vi.outputToResourceEntries(res.entries);
  }

  res.outputResource(exe);
  const newBuf = Buffer.from(exe.generate());
  const tmpPath = `${exePath}.tmp`;
  fs.writeFileSync(tmpPath, newBuf);
  fs.renameSync(tmpPath, exePath);
  console.log(`  • verified bundled yt-dlp/ffmpeg & embedded blue icon + v${embeddedVersion} metadata into ${path.basename(exePath)}`);
};
