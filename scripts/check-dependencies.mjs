import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const args = new Set(process.argv.slice(2));
const lockfileOnly = args.has('--lockfile-only');

const blockedPackages = new Map([
  ['axios', new Set(['1.14.1', '0.30.4'])],
  ['plain-crypto-js', new Set(['4.2.1'])],
]);

const indicatorsOfCompromise = [
  'sfrclak.com',
  '142.11.206.73',
  'f7d335205b8d7b20208fb3ef93ee6dc817905dc3ae0c10a0b164f4e7d07121cd',
  '617b67a8e1210e4fc87c92d1d1da45a2f311c08d26e89b12307cf583c900d101',
  '92ff08773995ebc8d55ec4b8e1a225d0d1e51efa4ef88b8849d0071230c9645a',
];

const findings = [];

function addFinding(type, target, details) {
  findings.push({ type, target, details });
}

function readJsonIfPresent(filePath) {
  if (!fs.existsSync(filePath)) {
    return null;
  }

  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function scanTextFileForIocs(filePath) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  for (const indicator of indicatorsOfCompromise) {
    if (content.includes(indicator)) {
      addFinding('ioc', filePath, `contains IOC ${indicator}`);
    }
  }
}

function scanPackageRecord(name, version, source) {
  const blockedVersions = blockedPackages.get(name);
  if (blockedVersions?.has(version)) {
    addFinding('package', source, `${name}@${version} is on the denylist`);
  }
}

function scanLockfile(lockfilePath) {
  const lockfile = readJsonIfPresent(lockfilePath);
  if (!lockfile) {
    return;
  }

  if (lockfile.packages && typeof lockfile.packages === 'object') {
    for (const [pkgPath, pkg] of Object.entries(lockfile.packages)) {
      if (!pkg || typeof pkg !== 'object' || typeof pkg.version !== 'string') {
        continue;
      }

      const name =
        typeof pkg.name === 'string' && pkg.name.length > 0
          ? pkg.name
          : pkgPath.split('node_modules/').pop();

      if (name) {
        scanPackageRecord(name, pkg.version, `${lockfilePath}:${pkgPath || '.'}`);
      }
    }
  }

  if (lockfile.dependencies && typeof lockfile.dependencies === 'object') {
    for (const [name, pkg] of Object.entries(lockfile.dependencies)) {
      if (!pkg || typeof pkg !== 'object' || typeof pkg.version !== 'string') {
        continue;
      }

      scanPackageRecord(name, pkg.version, `${lockfilePath}:dependencies.${name}`);
    }
  }
}

function walkInstalledPackages(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return;
  }

  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }

    if (entry.name.startsWith('.')) {
      continue;
    }

    const entryPath = path.join(dirPath, entry.name);

    if (entry.name.startsWith('@')) {
      walkInstalledPackages(entryPath);
      continue;
    }

    const packageJsonPath = path.join(entryPath, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      const pkg = readJsonIfPresent(packageJsonPath);
      if (pkg?.name && pkg?.version) {
        scanPackageRecord(pkg.name, pkg.version, packageJsonPath);
      }
    }

    const nestedNodeModules = path.join(entryPath, 'node_modules');
    if (fs.existsSync(nestedNodeModules)) {
      walkInstalledPackages(nestedNodeModules);
    }
  }
}

scanTextFileForIocs(path.join(rootDir, 'package-lock.json'));
scanTextFileForIocs(path.join(rootDir, 'package.json'));
scanLockfile(path.join(rootDir, 'package-lock.json'));

if (!lockfileOnly) {
  walkInstalledPackages(path.join(rootDir, 'node_modules'));
}

if (findings.length > 0) {
  console.error('Dependency security check failed.');
  for (const finding of findings) {
    console.error(`- [${finding.type}] ${finding.target} -> ${finding.details}`);
  }
  process.exit(1);
}

console.log(
  lockfileOnly
    ? 'Dependency security check passed for manifest and lockfile.'
    : 'Dependency security check passed for manifest, lockfile, and installed packages.',
);
