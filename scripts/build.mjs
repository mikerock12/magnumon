import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');

await fs.rm(dist, { recursive: true, force: true });
await fs.mkdir(path.join(dist, 'src'), { recursive: true });
await fs.cp(path.join(root, 'src'), path.join(dist, 'src'), { recursive: true });
await fs.copyFile(path.join(root, 'index.html'), path.join(dist, 'index.html'));
await fs.copyFile(path.join(root, 'play.html'), path.join(dist, 'play.html'));

let totalBytes = 0;
async function walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else totalBytes += (await fs.stat(full)).size;
  }
}
await walk(dist);

console.log(`Magnumon build concluído em dist/ (${(totalBytes / 1024).toFixed(1)} KB total, zero dependências externas).`);
