import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'scripts/course-images');
const destParent = path.join(root, 'public/images');
if (!fs.existsSync(dir)) process.exit(0);
const parts = fs.readdirSync(dir).filter(function (f) { return f.endsWith('.b64'); }).sort();
if (!parts.length) process.exit(0);

const b64 = parts.map(function (f) {
  return fs.readFileSync(path.join(dir, f), 'utf8');
}).join('').replace(/\s+/g, '');
const gz = Buffer.from(b64, 'base64');
const tarPath = path.join(dir, 'pack.tar.gz');
fs.writeFileSync(tarPath, gz);
fs.mkdirSync(path.join(destParent, 'course'), { recursive: true });
execSync('tar -xzf ' + JSON.stringify(tarPath) + ' -C ' + JSON.stringify(destParent), { stdio: 'inherit' });
fs.unlinkSync(tarPath);
console.log('unpacked course images from', parts.length, 'parts');
