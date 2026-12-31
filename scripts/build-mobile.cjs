const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
if (process.env.VERCEL) execFileSync('bun', ['run', 'build:web'], { stdio: 'inherit' });
else {
  fs.cpSync('public/images', 'mobile-web/public/images', { recursive: true });
  execFileSync(
    process.execPath,
    [require.resolve('next/dist/bin/next'), 'build', 'mobile-web', '--webpack'],
    { stdio: 'inherit' },
  );
  const path = require('node:path');
  const source = 'mobile-web/out';
  // Next emits new chunk hashes on every build. Retire only old generated files.
  const chunks = path.resolve('out/_next/static');
  if (fs.existsSync(chunks) && fs.realpathSync(chunks) === chunks) {
    for (const name of fs.readdirSync(chunks, { recursive: true })) {
      const file = path.join(chunks, name);
      if (fs.lstatSync(file).isFile() && !fs.existsSync(path.join(source, '_next/static', name)))
        fs.unlinkSync(file);
    }
  }
  fs.cpSync(source, 'out', { recursive: true });
}
