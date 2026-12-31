import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cardFeatures,parseCard,promptCard,renderCard,extractCardText} from '../src/card-context.js';
import {mainRequest,classificationRequest,greetingRequest} from '../src/requests.js';
import {isolateGreetings} from '../src/greeting-context.js';
import {validateAudit,runSingle,runComparison,inputIdentity} from '../src/evaluator.js';
import {renderAudit,renderComparison,reportToMarkdown} from '../src/report.js';
import {planEstimate} from '../src/cost-estimate.js';
import {restoreSelections} from '../src/immersion-panel.js';
import {CALIBRATION_CASES} from '../calibration/cases.js';
import {SPECIALISTS} from '../src/rubrics/specialists.js';
import {clean} from './fixtures/findings.js';

const fixture=id=>CALIBRATION_CASES.find(c=>c.id===id);
const kind={primary:'character',secondary:null};
const wyvern=readFileSync(new URL('./fixtures/wyvern-export.md',import.meta.url),'utf8');
const card={description:'Lee teaches piano. Lee is a piano teacher. Lee must always forgive.',first_mes:'A premium masterpiece. Hello!',alternate_greetings:['Welcome!']};
const config={provider:'custom',baseUrl:'https://example.invalid',key:'test',model:'test'};
const fill=v=>typeof v==='string'?(v.startsWith('NUMBER')?9:'A grounded, consistent portrayal.'):
  Array.isArray(v)?[]:Object.fromEntries(Object.entries(v).map(([k,value])=>[k,fill(value)]));
const report=(k=kind,c=card)=>clean(fill(mainRequest([c],[k]).template));
const flaw={owner:'behavioralRange',quote:'Lee must always forgive.',impact:'Forces reconciliation regardless of circumstances.',critical:true};
const padding={owner:'contextSlop',quote:'Lee teaches piano. Lee is a piano teacher.',shorter:'Lee teaches piano.',impact:'The second sentence restates the job without adding guidance.',critical:false};
const general={owner:'slop',quote:'A premium masterpiece.',impact:'The empty advertisement intrudes on the opening.',critical:false};
const validate=r=>validateAudit(r,kind,false,{card});
const expectReview=(raw,re)=>{
  const result=validate(raw);
  assert.equal(result.overallScore,null);
  assert.equal(result.incomplete,true);
  assert.match(result.validationWarnings.join(' '),re);
};
const response=value=>new Response(JSON.stringify({choices:[{finish_reason:'stop',message:{content:JSON.stringify(value)}}]}));

test('headings in examples stay inside the example through all model and identity paths',async()=>{
  const {a,b}=structuredClone(fixture('field-lifecycle'));
  assert.equal(renderCard(a),renderCard(b),'previously indistinguishable');
  assert.notEqual(promptCard(a),promptCard(b));
  assert.equal(promptCard(a),promptCard(extractCardText(a)));
  assert.notEqual(classificationRequest(a).prompt,classificationRequest(b).prompt);
  assert.notEqual(mainRequest([a],[kind]).prompt,mainRequest([b],[kind]).prompt);
  assert.notEqual(mainRequest([a,b],[kind,kind]).prompt,mainRequest([b,a],[kind,kind]).prompt);
  for(const item of [a,b])item.data.first_mes='Welcome.';
  const active=item=>greetingRequest(isolateGreetings(item).activeCard(0),false).prompt;
  assert.notEqual(active(a),active(b));
  if(globalThis.crypto?.subtle)assert.notEqual((await inputIdentity(a)).sha256,(await inputIdentity(b)).sha256);
});

test('Wyvern metadata makes real notes available to the selected reflection, including after editing',()=>{
  const c=parseCard(wyvern);
  for(const input of [wyvern,c,renderCard(c,{markers:true})]){
    assert.ok(cardFeatures(input).hasCreatorNotes);
    const req=mainRequest([input],[kind],{modules:[['creatorNotesNotes']]});
    assert.equal(typeof req.template.creatorNotesNotes,'string');
    const raw=report(kind,input);
    raw.creatorNotesNotes='The emphasis on quiet exploration fits the scene.';
    const result=validateAudit(raw,kind,false,req.options[0]);
    assert.equal(result.creatorNotesNotes,raw.creatorNotesNotes);
  }
  assert.equal(cardFeatures('## Character Metadata\n**Creator Notes:**\n**Tags:** none').hasCreatorNotes,false);
  assert.equal(cardFeatures("## Character Metadata\n**Creator's Notes**:\nQuiet exploration.").hasCreatorNotes,true);
  assert.equal(cardFeatures('## First Message\n**Creator Notes:** a joke').hasCreatorNotes,false);
});

test('evidence precedes scoring and summaries in both modes; new users keep the two documented default extras',()=>{
  assert.deepEqual(restoreSelections(null),{single:['datingProfile','shoppingList'],compareA:[],compareB:[]});
  assert.deepEqual(restoreSelections('{"single":[]}').single,[],'a saved empty choice stays empty');
  assert.deepEqual(restoreSelections('{"single":["shoppingList"]}').single,['shoppingList']);
  const one=mainRequest([card],[kind],{modules:[['datingProfile']]}).template;
  const both=mainRequest([card,card],[kind,kind]).template;
  for(const shape of [one,both.cardA,both.cardB]){
    assert.equal(Object.keys(shape)[0],'findings');
    assert.deepEqual(Object.keys(shape.core.inference),['rationale','score']);
    assert.equal(Object.keys(shape.slop)[0],'evidence');
    assert.ok(Object.keys(shape).indexOf('summary')>Object.keys(shape).indexOf('contextSlop'));
  }
  assert.equal(Object.keys(one).at(-1),'datingProfile');
});

test('a catastrophic limitation remains visible at 7.8 without a second penalty or a cap',()=>{
  const raw=report();
  raw.specialists.character.behavioralRange.score=0;
  raw.findings=[flaw];
  const result=validate(raw);
  assert.equal(result.overallScore,7.8);
  assert.equal(result.findings[0].field,'Description');
  const html=renderAudit(result);
  assert.match(html,/Critical findings/);
  assert.match(html,/Lee must always forgive/);
  assert.match(reportToMarkdown(result),/## Critical findings/);
  const both={cardA:result,cardB:validate(report()),comparison:{verdict:'Different scope.'}};
  assert.match(renderComparison(both),/Card A · Critical findings/);
  assert.doesNotMatch(renderComparison(both),/Card B · Critical findings/);
  assert.match(reportToMarkdown(both,'compare'),/## Critical findings/);
  raw.findings=[{...flaw,critical:false}];
  assert.equal(validate(raw).overallScore,result.overallScore);
  const historical=structuredClone(result);delete historical.findings;historical.appVersion='5.7.5';
  assert.doesNotMatch(renderAudit(historical),/Critical findings/);
  assert.match(reportToMarkdown(historical),/7\.8\/10/);
});

test('duplicate slop charges, unsupported low grades and manufactured evidence withhold the grade',()=>{
  const raw=report();raw.specialists.character.behavioralRange.score=4;
  expectReview(raw,/below 6/);
  raw.findings=[{...flaw,quote:'This never appeared.'}];
  expectReview(raw,/Excerpt not found/);
  raw.findings=[flaw];raw.slop={score:40,evidence:'Repeated loss of choice.'};
  expectReview(raw,/above zero/);
  raw.findings.push({...flaw,owner:'slop',impact:'Destroys the ability to decide.'});
  expectReview(raw,/Duplicate deduction/);
  raw.findings=[flaw,general];raw.slop.evidence='No flaws were found.';
  expectReview(raw,/supported finding/);
  raw.slop.evidence='The intrusive ad occurs once in the opening.';
  assert.ok(validate(raw).scoreComplete);
  raw.findings.push({...flaw,owner:'individuality'});
  expectReview(raw,/Duplicate/);
  raw.findings=[{...flaw,owner:'notACriterion'}];
  expectReview(raw,/Unknown/);
});

test('context waste requires a shorter persistent excerpt, support and a nonzero range',()=>{
  const raw=report();
  raw.contextSlop.score=85;
  raw.contextSlop.evidence='No flaws were found.';
  expectReview(raw,/percentage disagree/);
  raw.contextSlop.removablePercent={min:15,max:30};
  raw.contextSlop.score=25;
  raw.contextSlop.evidence='One sentence repeats the occupation. Both original functions remain.';
  raw.findings=[{...padding,quote:general.quote,shorter:''}];
  expectReview(raw,/persistent/);
  raw.findings=[{...padding,shorter:padding.quote}];
  expectReview(raw,/shorter edit/);
  raw.findings=[padding];
  assert.equal(validate(raw).incomplete,false);
  assert.match(reportToMarkdown(validate(raw)),/→ “Lee teaches piano\.”/);
  raw.findings[0]={...padding,impact:'<img src=x onerror=alert(1)>'};
  assert.doesNotMatch(renderAudit(validate(raw)),/<img/);
  raw.contextSlop.score=0;
  expectReview(raw,/zero but has deductions/);
});

test('a mixed comparison separates only multi-start diagnostics and estimates the captured requests',async t=>{
  const single={description:'A practical mechanic.',first_mes:'Good morning.'};
  const modules=[['greetingBreakdown'],[]],notes='Card A is a library scene.';
  const selections=[kind,{primary:'ensemble',secondary:'character'}];
  const cards=[wyvern,single];
  const plan=planEstimate({cards,selections,modules,separateGreetings:true,comparisonType:'remake',analyzerNotes:notes});
  const captured=[];
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    const {messages}=JSON.parse(options.body);
    captured.push(messages);
    const p=messages[1].content;
    if(p.includes('ACTIVE ROLEPLAY CONTEXT')){
      assert.match(p,/FRONTEND CONTRACT/);
      assert.match(p,/temporary register-conditioning/);
      assert.match(p,/CREATOR NOTES:/);
      assert.match(p,/THIS REQUEST CONCERNS CARD A ONLY/);
      return response({coverage:'Covered.',register:'Quiet',notes:'Supported.',score:9});
    }
    assert.doesNotMatch(p,/"profileGreetingCoverage"/);
    assert.match(p,/THIRD_START/);
    return response(clean(fill(JSON.parse(p.split('\n').find(line=>line.startsWith('{"cardA":'))))));
  });
  const r=await runComparison(config,wyvern,selections[0],single,selections[1],'remake',
    {modulesA:modules[0],separateGreetings:true,analyzerNotes:notes});
  assert.equal(captured.length,4);assert.equal(plan.requestCount,captured.length);
  assert.equal(plan.inputCharacters,captured.flat().reduce((n,m)=>n+m.content.length,0));
  assert.equal(r.cardA.greetingBreakdown.length,3);
  assert.deepEqual(r.cardA.optionalWarnings,[]);
  assert.equal(r.cardB.profileGreetingCoverage,null);
  assert.match(r.cardA.profileGreetingCoverage,/Greeting 2: Covered/);
});

test('low-confidence evidence reaches local review with no automatic additional request',async t=>{
  const raw=report();raw.slop.score=50;raw.slop.evidence='No flaws were found.';
  const fake=t.mock.method(globalThis,'fetch',async()=>response(raw));
  let reviews=0;
  const result=await runSingle({...config,onOutputIssue:async issue=>{
    reviews++;
    assert.match(issue.warnings.join(' '),/supported finding/);
    return {method:'partial',value:issue.partial.value};
  }},card,kind);
  assert.equal(fake.mock.callCount(),1);assert.equal(reviews,1);
  assert.equal(result.overallScore,null);assert.equal(result.core.craft.score,9);
});

test('shared hybrid keys require explicit ownership, with no duplicate criterion charge',()=>{
  const {kind:k,a}=fixture('hybrid-agency');
  const raw=report(k,a),quote=a.data.first_mes;
  raw.findings=[{...flaw,owner:'playerAgency',quote,critical:false}];
  const run=()=>validateAudit(raw,k,false,{card:a});
  assert.equal(run().overallScore,null);
  raw.findings[0].owner='scenarioCharacter.playerAgency';
  assert.equal(run().overallScore,9);
});

test('estimates reflect modules, portraits, extra classification for the correct card and exact systems',()=>{
  const plain=planEstimate({cards:[card]}),rich=planEstimate({cards:[card],modules:[['emotionalRegisters']],hasImage:true});
  assert.ok(rich.inputCharacters>plain.inputCharacters+1000);
  const b={description:'Brief.'},cards=[card,b];
  const base=planEstimate({cards});
  const auto=planEstimate({cards,selections:[kind,{primary:'auto',secondary:'auto'}]});
  const second=classificationRequest(b,'','B');
  assert.equal(auto.inputCharacters-base.inputCharacters,second.system.length+second.prompt.length);
  assert.equal(auto.requestCount,2);
});

test('calibration includes every specialist and hybrid cases without restoring obsolete penalties',()=>{
  for(const primary of Object.keys(SPECIALISTS))assert.ok(CALIBRATION_CASES.filter(c=>c.kind.primary===primary).length>=3);
  assert.ok(CALIBRATION_CASES.filter(c=>c.kind.secondary).length>=4);
  for(const id of ['motive-padding','prose-vs-filler'])assert.match(fixture(id).expectations.join(' '),/Context Slop/);
  const prompt=mainRequest([card],[kind]).prompt;
  assert.ok(prompt.length-promptCard(card).length<12000);
  assert.doesNotMatch(prompt,/never selling it|never casts spells|singular they/);
  assert.match(prompt,/even for a generic persona/);
  assert.match(prompt,/distinctive outlook can lack practical anchors/);
});

test('conditional and disabled lore stay distinct in isolated assessments and context evidence',()=>{
  const data={...card,mes_example:'Use a precise register.',character_book:{entries:[
    {enabled:false,content:'An unused discarded biography.'},
    {enabled:true,keys:['lesson'],content:'The class is held in the studio. The studio hosts the class.'}
  ]}};
  const active=isolateGreetings(data).activeCard(1);
  const prompt=greetingRequest(active,true).prompt;
  assert.match(prompt,/keyword entries trigger conditionally/);
  assert.match(prompt,/explicitly disabled entries are inactive/);
  assert.match(prompt,/temporary register-conditioning/);
  const raw=report(kind,data);
  raw.contextSlop={score:10,removablePercent:{min:4,max:12},evidence:'One restated location.'};
  const check=quote=>{
    raw.findings=[{...padding,quote,shorter:'In the studio.'}];
    return validateAudit(raw,kind,false,{card:data});
  };
  for(const quote of [data.mes_example,data.character_book.entries[0].content])assert.equal(check(quote).overallScore,null);
  assert.equal(check(data.character_book.entries[1].content).incomplete,false);
});

test('cross-card quotations never support the other half of a comparison',async t=>{
  const other={description:'A practical mechanic.'};
  const pair=clean(fill(mainRequest([card,other],[kind,kind]).template));
  pair.cardB.findings=[flaw];
  t.mock.method(globalThis,'fetch',async()=>response(pair));
  const result=await runComparison(config,card,kind,other,kind);
  assert.equal(result.cardA.overallScore,9);
  assert.equal(result.cardB.overallScore,null);
  assert.match(result.cardB.validationWarnings.join(' '),/Excerpt not found/);
});
