import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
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
  const workflowDir=join(root,'.github/workflows');
  for(const file of readdirSync(workflowDir)){
    const workflow=readFileSync(join(workflowDir,file),'utf8');
    assert.doesNotMatch(workflow,/llm\.ngodeai\.net|ngodeai\//i,file);
  }
});

test('deployment docs cover the manual webhook runbook for draft preview',()=>{
  const deployment=readFileSync(join(root,'docs/cloudflare-deployment.md'),'utf8');
  const rollout=readFileSync(join(root,'docs/telegram-api-rollout.md'),'utf8');
  for(const text of [deployment,rollout]){
    assert.match(text,/setWebhook/);
    assert.match(text,/getWebhookInfo/);
    assert.match(text,/stopped_message_generation/);
    assert.match(text,/allowed_updates/);
    assert.match(text,/drop_pending_updates/);
  }
  assert.match(deployment,/deliberately does not change the Telegram webhook/i);
  assert.match(rollout,/The Worker never calls\s+`setWebhook`/i);
  for(const text of [deployment,rollout]) assert.match(text,/it\s+does not return `secret_token`/i);
  assert.match(rollout,/Overlapping duplicate deliveries while a reply is still `pending`/i);
  assert.doesNotMatch(rollout,/Command replies still have the existing dedup-before-side-effect crash window/);
});
