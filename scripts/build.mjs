import { readFile, mkdir, cp, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root,'dist');
const lessons = JSON.parse(await readFile(path.join(root,'content/lessons.json'),'utf8'));
for (const lesson of lessons) {
  const file = lesson.slug === 'api-pagamentos' ? 'projects/payment-api/src/lib.rs'
    : lesson.slug === 'async-tokio' ? 'projects/payment-api/src/async_lab.rs' : null;
  if (file) { lesson.code = await readFile(path.join(root,file),'utf8'); lesson.source = file; }
  else if (lesson.code) lesson.source = 'labs/src/' + lesson.slug.replaceAll('-','_') + '.rs';
}
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
const siteDir = path.join(root,'site');
await cp(siteDir,out,{recursive:true,filter:(src)=>src !== path.join(siteDir,'dist')});
await writeFile(path.join(out,'lessons.json'),JSON.stringify(lessons));
console.log('Built static site:',lessons.length,'chapters');

// npm always runs scripts from the package root, but Vercel looks for the output
// directory inside the project's configured Root Directory. If the build was
// launched from a subfolder (INIT_CWD), mirror dist there so it is found either way.
const launchDir = path.resolve(process.env.INIT_CWD ?? root);
const relative = path.relative(root, launchDir);
if (relative && !relative.startsWith('..') && !path.isAbsolute(relative)) {
  const mirror = path.join(launchDir, 'dist');
  await rm(mirror, { recursive: true, force: true });
  await cp(out, mirror, { recursive: true });
  console.log('Mirrored output to', path.relative(root, mirror));
}
