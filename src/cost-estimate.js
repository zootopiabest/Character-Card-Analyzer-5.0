import {CACHE_KEY,toBrowserModels} from './openrouter-models.js?v=5.8';
import {parseCard,greetingsOf} from './card-context.js?v=5.8';
import {isolateGreetings} from './greeting-context.js?v=5.8';
import {classificationRequest,greetingRequest,mainRequest} from './requests.js?v=5.8';
// Character heuristics are not tokenizer-accurate. Output is a ceiling, not a forecast.
export function priceForModel(provider,model){if(provider!=='openrouter')return null;try{const saved=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');const match=toBrowserModels(saved?.models).find(m=>m.id===model);return match&&match.inputPrice!==null&&match.outputPrice!==null?{input:match.inputPrice,output:match.outputPrice}:null;}catch{return null;}}
const textLength=({system,prompt})=>system.length+prompt.length;
export function planEstimate({cards, separateGreetings=false, perGreeting=[], autoClassifications=0,
  selections=[], modules=[], hasImage=false, comparisonType='independent', baseOutput=16384, analyzerNotes=''}) {
  const inputs=cards.map(parseCard),kinds=[],split=[],selected=[];
  let bonus=0,classifications=0,diagnosticCalls=0,inputCharacters=0;
  for(const [i,card] of inputs.entries()) {
    const choice=selections[i] || {primary:i<autoClassifications?'auto':'character'};
    const target=inputs.length===2 ? (i===0?'A':'B') : null;
    if(choice.primary==='auto'||choice.secondary==='auto'){
      classifications++;
      inputCharacters+=textLength(classificationRequest(card,analyzerNotes,target));
    }
    // Unknown until classification. The UI explicitly labels these assumptions.
    kinds.push({primary:choice.primary==='auto'?'character':choice.primary,
      secondary:['none','auto'].includes(choice.secondary)?null:choice.secondary});
    selected.push(modules[i] || (perGreeting[i]?['greetingBreakdown']:[]));
    const graded=selected[i].includes('greetingBreakdown'),count=greetingsOf(card).length;
    split.push(separateGreetings&&count>1);
    if(split[i]){
      const isolated=isolateGreetings(card);
      for(let j=0;j<count;j++){
        diagnosticCalls++;
        inputCharacters+=textLength(greetingRequest(isolated.activeCard(j),graded,analyzerNotes,target));
      }
    } else if(graded)bonus+=250*count;
  }
  inputCharacters+=textLength(mainRequest(inputs,kinds,{modules:selected,split,hasImage,comparisonType,analyzerNotes}));
  const mainOutput=Math.max(1024,baseOutput+bonus),diagnosticOutput=Math.min(mainOutput,4096);
  return {inputCharacters,inputTokens:Math.ceil(inputCharacters/3.8),mainOutput,diagnosticCalls,
    requestCount:1+classifications+diagnosticCalls,extraGreetingTokens:bonus,
    maxOutputTokens:mainOutput+diagnosticCalls*diagnosticOutput+classifications*Math.min(1024,mainOutput)};
}
export function estimatePricing(plan,price){if(!price)return null;return {input:plan.inputTokens/1e6*price.input,ceiling:plan.inputTokens/1e6*price.input+plan.maxOutputTokens/1e6*price.output};}
export function formatUSD(value){return '$'+value.toFixed(value<0.01?5:3);}
