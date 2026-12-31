const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const source = 'out';
const ios = 'ios-xtool/Sources/YPAutoRental/Resources/web';

function files(root) {
  return fs.readdirSync(root, {recursive:true})
    .filter(name => fs.statSync(path.join(root, name)).isFile()).map(name=>name.split(path.sep).join("/")).sort();
}

const assets = files(source);
assert.deepEqual(files(ios), assets, 'Run bash scripts/sync-ios-web.sh');
for (const name of assets) {
  const bytes = fs.readFileSync(path.join(source, name));
  assert.ok(bytes.equals(fs.readFileSync(path.join(ios, name))), name);
  if (!name.endsWith('.html')) continue;
  for (const [, url] of bytes.toString().matchAll(/(?:src|href)="(\/[^"#?]*)/g)) {
    const target = decodeURIComponent(url).slice(1);
    assert.ok(assets.includes(target) || assets.includes(path.posix.join(target,'index.html')), url);
  }
}
console.log('Verified local HTML references and', assets.length, 'identical web assets');
