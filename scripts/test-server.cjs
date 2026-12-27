const { spawn, spawnSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const repo = path.resolve(__dirname, '..');

/**
 * Starts an isolated development test server:
 * - random YP_TEST_RUN (disposable SQLite database under the OS temp dir)
 * - random opaque session tokens per isolated identity
 * - Clerk disabled (blank keys) so only test identities are authorised
 */
async function startTestServer({ port } = {}) {
  const run = crypto.randomBytes(16).toString('hex');
  // Next writes its custom distDir into these files even for an isolated dev server.
  // Restore the originals only when the only changes belong to this run.
  const configPath = path.join(repo, 'tsconfig.json');
  const envPath = path.join(repo, 'next-env.d.ts');
  const beforeConfig = fs.readFileSync(configPath, 'utf8');
  const beforeEnv = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : null;
  function restoreGeneratedPaths() {
    const after = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const marker = '.next-test-' + run + '/';
    if (after.include.some(item => item.startsWith(marker))) {
      after.include = after.include.filter(item => !item.startsWith(marker));
      if (JSON.stringify(after) === JSON.stringify(JSON.parse(beforeConfig))) {
        fs.writeFileSync(configPath, beforeConfig);
      }
    }
    if (beforeEnv && fs.existsSync(envPath)) {
      const now = fs.readFileSync(envPath, 'utf8');
      const withoutRoutes = text => text.split(/\r?\n/).filter(line => !line.startsWith('import "./.next')).join('\n');
      if (now.includes(marker) && withoutRoutes(now) === withoutRoutes(beforeEnv)) fs.writeFileSync(envPath, beforeEnv);
    }
  }
  const tokens = Object.fromEntries(
    ['admin', 'staff', 'customer', 'other'].map((role) => [role, crypto.randomBytes(32).toString('hex')]),
  );
  const chosenPort = port || 3300 + Math.floor(Math.random() * 400);
  const base = `http://localhost:${chosenPort}`;
  const env = {
    ...process.env,
    NODE_ENV: 'development',
    NEXT_TELEMETRY_DISABLED: '1',
    DISABLE_HMR: 'true',
    YP_TEST_RUN: run,
    YP_SESSION_admin: tokens.admin,
    YP_SESSION_staff: tokens.staff,
    YP_SESSION_customer: tokens.customer,
    YP_SESSION_other: tokens.other,
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: '',
    CLERK_SECRET_KEY: '',
    YP_NEXT_DIST: '.next-test-' + run,
  };

  const logs = [];
  const capture = (chunk) => {
    logs.push(chunk.toString());
    if (logs.length > 400) logs.shift();
  };
  const nextBin = path.join(repo, 'node_modules', 'next', 'dist', 'bin', 'next');
  const child = spawn(
    process.execPath,
    [nextBin, 'dev', '--webpack', '-p', String(chosenPort), '-H', '127.0.0.1'],
    { cwd: repo, env, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  child.stdout.on('data', capture);
  child.stderr.on('data', capture);

  for (let i = 0; i < 240; i++) {
    if (child.exitCode !== null) {
      throw new Error('Test server exited early:\n' + logs.slice(-15).join(''));
    }
    try {
      const response = await fetch(`${base}/api/workspace`, {
        signal: AbortSignal.timeout(3000),
      });
      if (response.ok) {
        return {
          base,
          port: chosenPort,
          tokens,
          run,
          logs,
          stop: async () => {
            try {
              spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
                stdio: 'ignore',
              });
            } catch {
              /* ignore */
            }
            await new Promise((resolve) => setTimeout(resolve, 400));
            restoreGeneratedPaths();
            try {
              fs.rmSync(path.join(os.tmpdir(), 'yp-' + run), {
                recursive: true,
                force: true,
              });
              fs.rmSync(path.join(repo, '.next-test-' + run), {
                recursive: true,
                force: true,
              });
            } catch {
              /* ignore */
            }
          },
        };
      }
    } catch {
      /* still starting */
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  try {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
    });
  } catch {
    /* ignore */
  }
  throw new Error('Test server did not become ready:\n' + logs.slice(-20).join(''));
}

module.exports = { startTestServer };
