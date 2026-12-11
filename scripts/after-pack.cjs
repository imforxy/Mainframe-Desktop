const fs = require('node:fs');
const path = require('node:path');
const ResEdit = require('resedit');

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return;

  const productName = context.packager.appInfo.productName;
  const version = context.packager.appInfo.version || '1.0.0';
  const exePath = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.exe`);
  const iconPath = path.resolve(context.packager.projectDir, 'build', 'icon.ico');

  if (!fs.existsSync(exePath) || !fs.existsSync(iconPath)) return;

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
  const viList = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
  if (viList.length > 0) {
    const vi = viList[0];
    const parts = version.split('.').map((n) => parseInt(n, 10) || 0);
    while (parts.length < 4) parts.push(0);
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
  console.log(`  • embedded blue icon & metadata into ${path.basename(exePath)} via resedit`);
};
