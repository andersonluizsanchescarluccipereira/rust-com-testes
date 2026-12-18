import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const lessons=JSON.parse(await readFile(new URL('../content/lessons.json',import.meta.url),'utf8'));
test('curriculum has unique slugs and complete lesson fields',()=>{
  assert.ok(lessons.length>=25);
  assert.equal(new Set(lessons.map(l=>l.slug)).size,lessons.length);
  for(const lesson of lessons){
    assert.ok(/^[a-z0-9-]+$/.test(lesson.slug));
    for(const k of ['group','title','goal','concept','exercise','java','dotnet','ref'])assert.ok(lesson[k],lesson.slug+' '+k);
    assert.ok(lesson.steps.length>=3);
  }
});
test('embedded standard-library labs match original sources',async()=>{
  for(const l of lessons.filter(l=>l.code)){
    const file=await readFile(new URL('../labs/src/'+l.slug.replaceAll('-','_')+'.rs',import.meta.url),'utf8');
    assert.equal(file.trim(),l.code.trim());
    assert.ok(file.includes('#[test]'));
  }
});
test('module declarations cover every standalone lab',async()=>{
  const source=await readFile(new URL('../labs/src/lib.rs',import.meta.url),'utf8');
  for(const l of lessons.filter(l=>l.code))assert.ok(source.includes('pub mod '+l.slug.replaceAll('-','_')+';'));
});

test('client renders overview, chapter, search, progress and comparison with simulated DOM',async()=>{
  const {runInNewContext}=await import('node:vm');
  const source=await readFile(new URL('../site/app.js',import.meta.url),'utf8');
  const data=JSON.parse(JSON.stringify(lessons));
  for(const lesson of data) if(lesson.code) lesson.source = 'labs/src/' + lesson.slug.replaceAll('-','_') + '.rs';
  const elements=new Map();
  const attributes=new Map();
  const makeElement=()=>({
    innerHTML:'',textContent:'',value:'',hidden:true,open:false,style:{},dataset:{},
    events:{},classList:{remove(){},toggle(){return true}},
    addEventListener(name,fn){this.events[name]=fn},
    setAttribute(k,v){attributes.set(k,v)},focus(){},
    showModal(){this.open=true},close(){this.open=false}
  });
  const element=(key)=>{if(!elements.has(key))elements.set(key,makeElement());return elements.get(key)};
  const saved=new Map();
  const document={getElementById:element,querySelector:element,documentElement:makeElement(),addEventListener(){},title:''};
  const location={hash:'#inicio'};
  const window={scrollTo(){},addEventListener(name,fn){this[name]=fn}};
  const ctx={document,location,window,history:{replaceState(){}},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},matchMedia:()=>({matches:false}),fetch:async()=>({ok:true,json:async()=>data}),setTimeout};
  runInNewContext(source,ctx);
  await new Promise(r=>setImmediate(r));
  assert.match(element('main').innerHTML,/Aprenda Rust/);
  assert.match(element('course-nav').innerHTML,/Ownership/);
  location.hash='#primeiro-teste';
  window.hashchange();
  assert.match(element('main').innerHTML,/Cargo e o primeiro teste/);
  assert.match(element('main').innerHTML,/cargo test --manifest-path/);
  element('complete').events.click();
  assert.match(saved.get('rustlab-progress-v1'),/primeiro-teste/);
  assert.ok(element('progress-detail').textContent.startsWith('1 de '+lessons.length));
  element('search-toggle').events.click();
  element('search-input').value='ownership';
  element('search-input').events.input();
  assert.match(element('search-results').innerHTML,/Ownership, move e Copy/);
  location.hash='#comparativo';
  window.hashchange();
  assert.match(element('main').innerHTML,/Rust × Java × .NET/);
});
