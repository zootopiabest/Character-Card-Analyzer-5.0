import test from 'node:test';
import assert from 'node:assert/strict';
import {mainRequest} from '../src/requests.js';
import {validateAudit} from '../src/evaluator.js';
import {renderAudit,reportToMarkdown} from '../src/report.js';

const kind={primary:'character',secondary:null},card={description:'Lee must always forgive.',first_mes:'Hi.'};
const fill=v=>typeof v==='string'?(v.startsWith('NUMBER')?8:'Works.'):Array.isArray(v)?[]:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,fill(x)]));
const clean=n=>{
  const r=fill(mainRequest([card],[kind]).template);r.findings=[];
  r.slop={score:0,evidence:'Nothing remains.'};r.contextSlop={score:0,removablePercent:{min:0,max:0},evidence:'Each line earns its space.'};
  for(const [module,group] of Object.entries({core:r.core,...r.specialists}))for(const [key,c] of Object.entries(group)){
    c.score=n;
    if(n<6)r.findings.push({owner:module+'.'+key,quote:'Lee must always forgive.',impact:'Limits '+key+'.',critical:false});
  }
  return r;
};
const grade=r=>validateAudit(r,kind,false,{card});

test('clean writing never lifts a grade above its rubric quality',()=>{
  for(const n of [0,1,3,5,6,7,8,10])assert.equal(grade(clean(n)).overallScore,n);
});
test('exact ties round up',()=>{
  const r=clean(8); // 0.45 x 8 + 0.55 x 7 = 7.45
  for(const c of Object.values(r.specialists.character))c.score=7;
  assert.equal(grade(r).overallScore,7.5);
});
test('a critical finding and a competent score for the same criterion contradict each other',()=>{
  const r=clean(8);
  r.findings=[{owner:'behavioralRange',quote:'Lee must always forgive.',impact:'Removes every other response.',critical:true}];
  assert.equal(grade(r).overallScore,null);assert.match(grade(r).validationWarnings.join(' '),/critical finding but scores 6 or higher/);
  r.specialists.character.behavioralRange.score=5;assert.equal(grade(r).scoreComplete,true);
  r.specialists.character.behavioralRange.score=8;r.findings[0].critical=false;assert.equal(grade(r).overallScore,8);
});
test('reports state the formula they were graded with, and earlier ones are never regraded',()=>{
  const now=grade(clean(5));
  assert.equal(now.scoringVersion,'rubric-share-1');assert.match(renderAudit(now),/80% secured/);
  const before={...now,scoringVersion:'context-slop-1',overallScore:6};
  assert.match(renderAudit(before),/6\.0<small>/);assert.match(reportToMarkdown(before),/10% context efficiency \(earlier scoring\)/);
});
