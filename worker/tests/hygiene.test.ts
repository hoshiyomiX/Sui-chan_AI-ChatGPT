import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';

const root=join(dirname(fileURLToPath(import.meta.url)),'..','..');
const legacy=['bot','config','static','Dockerfile','docker-compose.yml','.dockerignore','requirements.txt'];

test('legacy Python, Docker, Mongo and credential files are removed',()=>{
  for(const path of legacy) assert.equal(existsSync(join(root,path)),false,`${path} must be removed`);
});

test('README and docs are Worker-only and do not advertise removed features',()=>{
  const readme=readFileSync(join(root,'README.md'),'utf8');
  assert.match(readme,/Cloudflare Workers/i);
  assert.doesNotMatch(readme,/docker|mongodb|mongo|\bpython\b|config\/config\./i);
  assert.doesNotMatch(readme,/\/reasoning|jev-1\.13-free/i);
  for(const doc of ['docs/cloudflare-deployment.md','docs/comet-persona.md']){
    const text=readFileSync(join(root,doc),'utf8');
    assert.doesNotMatch(text,/python\/mongo|rollback to python|legacy python|jev-1\.13-free|\/reasoning <pesan>/i,doc);
  }
});

test('stale diagnostic workflow and old provider probe are removed',()=>{
  assert.equal(existsSync(join(root,'.github/workflows/diagnose-worker.yml')),false);
  const worker=readFileSync(join(root,'.github/workflows/worker.yml'),'utf8');
  assert.doesNotMatch(worker,/llm\.ngodeai\.net|ngodeai\//i);
});
