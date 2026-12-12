import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatAnswer } from '../src/formatting.ts';

test('Markdown renders styles, emoji offsets, quotes, code and readable native table fallback',()=>{
  const plan=formatAnswer('😀 **bold _inside_**\n\n> quoted\n\n```sh\n  echo "<hi>"\n```\n\n| A | B |\n|---|---|\n| x | y |',true);
  const html=plan.parts.map(p=>p.html??'').join('');
  assert.match(html,/<strong>bold <em>inside<\/em><\/strong>/);
  assert.match(html,/<blockquote>/);assert.match(html,/<table>/);
  const fallback=plan.parts.flatMap(p=>p.fallback);
  assert.ok(fallback.some(p=>p.entities.some(e=>e.type==='bold'&&p.text.slice(e.offset,e.offset+e.length)==='bold inside')));
  assert.ok(fallback.some(p=>p.entities.some(e=>e.type==='pre'&&e.language==='sh'&&p.text.slice(e.offset,e.offset+e.length).includes('  echo "<hi>"'))));
  assert.match(fallback.map(p=>p.text).join(''),/x.*y/s);
});
test('untrusted HTML, media, buttons and unsafe URLs cannot become active markup',()=>{
  const plan=formatAnswer('<script>alert(1)</script>\n\n<tg-button data="x">click</tg-button>\n\n![pic](https://host/image.png)\n\n[bad](javascript:alert(1))\n\n<u onclick="x">under</u>',true);
  const html=plan.parts.map(p=>p.html??'').join('');
  assert.doesNotMatch(html,/<script|<tg-button|<img|onclick=|href="javascript:/);
  assert.match(html,/<u>under<\/u>/);assert.match(html,/pic/);
});
test('long code and emoji split without losing text or exceeding entity boundaries',()=>{
  const text='😀  x\n'.repeat(3000);
  const parts=formatAnswer('```js\n'+text+'```',true).parts.flatMap(p=>p.fallback);
  assert.ok(parts.length>1);
  assert.equal(parts.map(p=>p.text).join('').trimEnd(),text.trimEnd());
  for(const p of parts){assert.ok(p.text.length<=4096);assert.doesNotMatch(p.text,/^[\uDC00-\uDFFF]|[\uD800-\uDBFF]$/);for(const e of p.entities)assert.ok(e.offset>=0&&e.offset+e.length<=p.text.length);}
});
test('details, spoiler, math, tasks and footnotes stay readable, malformed fences preserve content',()=>{
  const source='||secret|| ==mark== $x^2$\n\n- [x] done\n\nNote[^a]\n\n[^a]: explanation\n\n<details><summary>More</summary>body</details>\n\n```python\n  unfinished';
  const html=formatAnswer(source,true).parts.map(p=>p.html??'').join('');
  assert.match(html,/<tg-spoiler>secret/);assert.match(html,/<tg-math>x\^2/);assert.match(html,/<details>/);assert.match(html,/explanation/);
  assert.match(html,/unfinished/);
});
test('filtered-only input stays bounded and dense entities stay within Telegram limits',()=>{
  for(const source of ['<script>'+ 'x'.repeat(10000)+'</script>', '**a** '.repeat(300)]){
    for(const p of formatAnswer(source).parts.flatMap(p=>p.fallback)){
      assert.ok(p.text.length<=4096);assert.ok(p.entities.length<=100);
    }
  }
});

test('ordered lists, tasks and code nested in styles retain readable safe formatting',()=>{
  const plan=formatAnswer('3. third\n4. fourth\n\n- [x] done\n\n<b>before <code>x</code> after</b>',true);
  const payloads=plan.parts.flatMap(p=>p.fallback);
  assert.match(payloads.map(p=>p.text).join(''),/3\. third/);
  assert.match(plan.parts.map(p=>p.html??'').join(''),/checked/);
  for(const p of payloads)for(const c of p.entities.filter(e=>e.type==='code'))
    assert.ok(!p.entities.some(e=>e.type==='bold'&&e.offset<c.offset+c.length&&e.offset+e.length>c.offset));
});
test('boundary whitespace never becomes an empty Telegram message',()=>{
 const plan=formatAnswer('```\n'+'x'.repeat(4095)+'\n```\n\nAfter');
 assert.ok(plan.parts.flatMap(p=>p.fallback).every(p=>p.text.trim().length>0));
 assert.match(plan.parts.flatMap(p=>p.fallback).map(p=>p.text).join(''),/After/);
});
test('footnote fragments remain readable without standard message links',()=>{
 const plan=formatAnswer('Note[^a]\n\n[^a]: explanation',true);
 assert.ok(plan.parts.flatMap(p=>p.fallback).flatMap(p=>p.entities).every(e=>e.type!=='text_link'||!e.url?.startsWith('#')));
});
test('custom inline delimiters work inside ordinary sentences',()=>{
 const parts=formatAnswer('text ||secret|| and ==bright== plus $x^2$ end',true).parts;
 assert.match(parts.map(p=>p.html).join(''),/<tg-spoiler>secret<\/tg-spoiler>/);
 assert.match(parts.map(p=>p.html).join(''),/<mark>bright<\/mark>/);
 assert.match(parts.map(p=>p.html).join(''),/<tg-math>x\^2<\/tg-math>/);
});
test('hostile deep nesting degrades to bounded readable text',()=>{
 const plan=formatAnswer('<b>'.repeat(4000)+'deep'+'</b>'.repeat(4000),true);
 assert.equal(plan.parts.flatMap(p=>p.fallback).map(p=>p.text).join('').trim(),'deep');
});
