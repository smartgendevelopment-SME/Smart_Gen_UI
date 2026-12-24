import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const srcDir = path.join(projectRoot, 'src');
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'srm-auth-tests-'));

try {
  const tempTsConfig = path.join(outDir, 'tsconfig.test.json');
  fs.writeFileSync(
    tempTsConfig,
    JSON.stringify({
      compilerOptions: {
        outDir,
        rootDir: srcDir,
        baseUrl: projectRoot,
        paths: {
          '@/*': ['src/*'],
        },
        typeRoots: [path.join(projectRoot, 'node_modules', '@types')],
        types: ['node'],
        module: 'commonjs',
        moduleResolution: 'node',
        target: 'ES2020',
        lib: ['dom', 'es2020'],
        esModuleInterop: true,
        skipLibCheck: true,
        strict: true,
        noEmit: false,
      },
      include: [
        path.join(srcDir, 'lib', 'auth', 'auth.test.ts'),
        path.join(srcDir, 'lib', 'auth', 'register.test.ts'),
        path.join(srcDir, 'lib', 'auth', 'passwordRecovery.test.ts'),
      ],
    }),
  );

  const tscBin = path.join(projectRoot, 'node_modules', 'typescript', 'bin', 'tsc');
  execFileSync(process.execPath, [tscBin, '-p', tempTsConfig], {
    cwd: projectRoot,
    stdio: 'inherit',
  });

  const registerHookPath = path.join(outDir, 'alias-hook.cjs');
  fs.writeFileSync(
    registerHookPath,
    `const Module = require('module');
const path = require('path');
const origResolve = Module._resolveFilename;
const outRoot = ${JSON.stringify(outDir)};
const nodeModulesRoot = ${JSON.stringify(path.join(projectRoot, 'node_modules'))};
Module._resolveFilename = function(request, parent, isMain, options) {
  if (request.startsWith('@/')) {
    const mapped = path.join(outRoot, request.slice(2));
    return origResolve.call(this, mapped, parent, isMain, options);
  }
  try {
    return origResolve.call(this, request, parent, isMain, options);
  } catch (err) {
    if (!request.startsWith('.') && !path.isAbsolute(request)) {
      const fromAppModules = path.join(nodeModulesRoot, request);
      return origResolve.call(this, fromAppModules, parent, isMain, options);
    }
    throw err;
  }
};
`,
  );

  const compiledTests = [
    path.join(outDir, 'lib', 'auth', 'auth.test.js'),
    path.join(outDir, 'lib', 'auth', 'register.test.js'),
    path.join(outDir, 'lib', 'auth', 'passwordRecovery.test.js'),
  ];
  execFileSync(process.execPath, ['--require', registerHookPath, '--test', ...compiledTests], {
    cwd: projectRoot,
    stdio: 'inherit',
  });
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
}
