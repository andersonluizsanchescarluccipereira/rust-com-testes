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
await cp(path.join(root,'site'),out,{recursive:true});
await writeFile(path.join(out,'lessons.json'),JSON.stringify(lessons));
console.log('Built static site:',lessons.length,'chapters');
