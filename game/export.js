// Keep the two static releases in sync with the playable source page.
const fs = require('fs');
const { createHash } = require('crypto');

function assetURL(file) {
  const bytes = fs.readFileSync('css-dist/' + file);
  const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
  return file + '?v=' + version;
}

fs.copyFileSync('src/style.css', 'css-dist/style.css');
const html = fs.readFileSync('src/test.html', 'utf8')
  .replace('href="style.css"', 'href="' + assetURL('style.css') + '"')
  .replace(/(?:<script src="js\/[^"]+"><\/script>\s*)+/, '<script src="' + assetURL('scripts.min.js') + '"></script>\n');
fs.writeFileSync('css-dist/index.html', html);
for (const file of ['index.html', 'scripts.min.js', 'style.css']) {
  fs.copyFileSync('css-dist/' + file, '../docs/day29/' + file);
}
