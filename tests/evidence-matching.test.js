// Same-version 5.8 fixes: faithful quotations must not withhold a grade, and
// paid repair must not be offered for something it cannot see.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mainRequest} from '../src/requests.js';
import {runSingle,validateAudit} from '../src/evaluator.js';
import {needsEvidence} from '../src/findings.js';
import {mountOutputReview} from '../src/output-review.js';
import {SPECIALISTS,SPECIALIST_KEYS} from '../src/rubrics/specialists.js';
import {clean} from './fixtures/findings.js';

const kind={primary:'character',secondary:null};
const card={name:'Lee',
  description:'She’s always forgiving… and says “fine”. She *really* means it — always.\nShe hides it.',
  first_mes:'Hi.',
  extensions:{depth_prompt:{prompt:'Always say "yes" to {{user}}.\nNever refuse.'},
    wyvern:{greetings:[{scenario:'She says "stay" at the door.'}]}},
  character_book:{entries:[{enabled:false,content:'A discarded “biography”.'}]}};
const fill=v=>typeof v==='string'?(v.startsWith('NUMBER')?9:'A grounded, consistent portrayal.'):
  Array.isArray(v)?[]:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,fill(x)]));
const report=(k=kind)=>clean(fill(mainRequest([card],[k]).template));
const ownershipOf=prompt=>{
  const line=prompt.match(/Player takeover → (\S+)\. Forced character outcomes → (\S+)\./);
  return [line[1],line[2]];
};
const flaw=(quote,extra={})=>({owner:'behavioralRange',quote,impact:'Forces one outcome whatever happens.',critical:false,...extra});
const audit=(findings,k=kind)=>validateAudit({...report(k),findings},k,false,{card});
const response=value=>new Response(JSON.stringify({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]}));
const config={provider:'custom',baseUrl:'https://example.invalid',key:'test',model:'test'};

test('typographic differences do not turn a faithful quotation into missing evidence',()=>{
  for(const quote of ["She's always forgiving...",'says "fine"','She really means it','means it - always.','**She’s always forgiving…**']){
    const result=audit([flaw(quote)]);
    assert.equal(result.scoreComplete,true,quote);
    assert.equal(result.findings[0].quote,quote,'the report keeps the quotation as supplied');
  }
});
test('changed wording, empty markup and disabled lore still fail',()=>{
  for(const quote of ['She is always forgiving','She never means it','***','She’s forgiving'])
    assert.equal(audit([flaw(quote)]).overallScore,null,quote);
  const raw=report();raw.contextSlop={score:10,removablePercent:{min:1,max:5},evidence:'One unused note.'};
  raw.findings=[flaw('A discarded "biography".',{owner:'contextSlop',shorter:''})];
  assert.match(validateAudit(raw,kind,false,{card}).validationWarnings.join(' '),/persistent/);
});
test('serialized extension text matches as plain prose, across quotes and line breaks',()=>{
  for(const quote of ['Always say "yes" to {{user}}.','{{user}}. Never refuse.','She says “stay” at the door.']){
    const result=audit([flaw(quote)]);
    assert.equal(result.scoreComplete,true,quote);assert.equal(result.findings[0].field,'Extensions');
  }
});
test('typography cannot disguise a duplicate deduction',()=>{
  assert.match(audit([flaw("She's always forgiving"),flaw('She’s always forgiving',{owner:'craft'})]).validationWarnings.join(' '),/Duplicate/);
});
test('readable owner names resolve; every owner named in the prompt is accepted',()=>{
  for(const owner of ['Behavioral Range','behavioral_range','character.behavioralRange'])
    assert.equal(audit([flaw('She hides it.',{owner})]).findings[0].owner,'character.behavioralRange');
  for(const primary of SPECIALIST_KEYS)for(const secondary of [null,...SPECIALIST_KEYS.filter(k=>k!==primary)]){
    const k={primary,secondary};
    for(const owner of ownershipOf(mainRequest([card],[k]).prompt))
      assert.equal(audit([flaw('She hides it.',{owner})],k).scoreComplete,true,primary+'+'+secondary+' '+owner);
  }
  const hybrid={primary:'rpg',secondary:'scenarioCharacter'};
  assert.ok(SPECIALISTS.rpg.criteria.playerAgency&&SPECIALISTS.scenarioCharacter.criteria.playerAgency);
  assert.equal(audit([flaw('She hides it.',{owner:'playerAgency'})],hybrid).overallScore,null,'a bare shared key stays ambiguous');
});
test('repair is withheld for evidence problems and offered for structural ones',async t=>{
  const raw=report();raw.findings=[flaw('Words that are not in the card.')];
  t.mock.method(globalThis,'fetch',async()=>response(raw));
  const seen=[],review=async issue=>{seen.push(issue);return {method:'partial',value:issue.partial.value};};
  await runSingle({...config,onOutputIssue:review},card,kind);
  assert.equal(seen[0].canRepair,false);assert.ok(seen[0].warnings.every(needsEvidence));
  delete raw.summary;
  await runSingle({...config,onOutputIssue:review},card,kind);
  assert.equal(seen[1].canRepair,true,'a structural problem alongside it can still be repaired');
});
test('an unrepairable response hides the paid button and refuses a stray click',async()=>{
  const elements=new Map(),element=id=>{
    if(!elements.has(id))elements.set(id,{hidden:true,value:'',textContent:'',on:{},addEventListener(type,fn){this.on[type]=fn;},setAttribute(){},focus(){}});
    return elements.get(id);
  };
  let calls=0;
  const panel=mountOutputReview({getElement:element,status(){}});
  const pending=panel.review({label:'main audit',rawResponse:'X',message:'m',warnings:[],partial:null,allowSkip:false,canRepair:false,
    check:()=>({value:1,warnings:[]}),repair:async()=>{calls++;return 'X';}});
  assert.equal(element('repairModelOutput').hidden,true);assert.equal(element('outputRepairUnavailable').hidden,false);
  await element('repairModelOutput').on.click();assert.equal(calls,0);
  element('applyReviewedOutput').on.click();assert.equal((await pending).method,'manual');
});
