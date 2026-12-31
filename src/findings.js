import {parseCard} from './card-context.js?v=5.8';

// These checks establish attribution and internal consistency, not whether the
// model's interpretation is persuasive. Never repair a judgment or reweight it.
const normalized = value => typeof value==='string' ? value.normalize('NFC').replace(/\s+/gu,' ').trim() : '';
// Models retype typography. Fold it for comparison only; wording must still match.
const matchKey = value => normalized(value).replace(/[‘’‚‛ʼ′]/g,"'").replace(/[“”„‟″]/g,'"')
  .replace(/…/g,'...').replace(/[‐‑–—―]|--+/g,'-').replace(/\*+/g,'').replace(/\s+/g,' ').trim();
// "Behavioral Range", "behavioral_range" and "behavioralRange" name one criterion.
const ownerKey = value => typeof value==='string' ? value.toLowerCase().replace(/[^a-z0-9.]/g,'') : '';
// These need the card or a new judgment. The repair request has neither.
const EVIDENCE='Evidence check: ';
export const needsEvidence = warning => typeof warning==='string' && warning.includes(EVIDENCE);
const noDefect = value => /^(?:none(?: found| evidenced)?|no (?:actual |genuine |evidenced |observable |significant |meaningful |execution |context )*(?:slop|flaws?|issues?|defects?|dysfunction|harm|bloat|filler|problems?|waste|redundancy)(?: (?:was |were |is |are )?(?:found|identified|evidenced|observed|detected|present))?)[.!\s]*$/i.test(normalized(value));

// Extensions and metadata are stored as serialized JSON. Models quote the decoded
// text (depth prompts, per-greeting scenarios), so offer each string value too.
function jsonStrings(body) {
  let value;
  try{value=JSON.parse(body);}catch{return [];}
  if(!value||typeof value!=='object')return [];
  const found=[],visit=v=>{
    if(typeof v==='string')found.push(v);
    else if(v&&typeof v==='object')Object.values(v).forEach(visit);
  };
  visit(value);
  return found;
}
function passages(card) {
  return parseCard(card).sections.flatMap(s=>{
    const label=s.name || 'Unstructured Card Text';
    const persistent=!s.greetingId && !/^(?:Name$|Example Dialogue|Intended Frontend|Creator Notes|Intent Tags|.*Metadata|Alternate Greeting Notes)/i.test(label);
    // Formatted lorebook sections keep disabled text visible for diagnostics,
    // but disabled entries cannot supply examples of persistent waste.
    const chunks=/^Lorebook$/i.test(label) ? s.body.split(/(?=^### Entry \d+: )/m) : [s.body,...jsonStrings(s.body)];
    return chunks.map(text=>({label,text:matchKey(text),persistent:persistent && !/^### Entry \d+: disabled\b/.test(text)}));
  });
}

export function validateFindings(raw,{card,core,specialists,slop,contextSlop}) {
  const errors=[],findings=[];
  if(!Array.isArray(raw))return {findings,errors:['Missing findings array. Use [] only when there are no deductions.']};
  const criteria=new Map();
  for(const [module,group] of Object.entries({core,...specialists})){
    for(const [key,value] of Object.entries(group))criteria.set(module+'.'+key,value);
  }
  function resolveOwner(key) {
    const wanted=ownerKey(key);
    if(!wanted)return null;
    const direct=['slop','contextSlop',...criteria.keys()].find(k=>ownerKey(k)===wanted);
    if(direct)return direct;
    const matches=[...criteria.keys()].filter(k=>ownerKey(k.split('.')[1])===wanted);
    return matches.length===1 ? matches[0] : null;
  }
  const sources=card!=null && raw.length ? passages(card) : null;
  for(const [index,item] of raw.entries()) {
    const error=message=>errors.push('Finding '+(index+1)+': '+message);
    const unsupported=message=>errors.push(EVIDENCE+'Finding '+(index+1)+': '+message);
    const owner=resolveOwner(item?.owner),quote=normalized(item?.quote),impact=normalized(item?.impact),key=matchKey(item?.quote);
    if(!owner){error('Unknown or ambiguous scoring owner. Use one selected criterion, slop or contextSlop.');continue;}
    if(!key||!impact||noDefect(impact)||typeof item.critical!=='boolean'){
      error('Expected an excerpt, specific harm and a boolean critical flag.');continue;
    }
    const context=owner==='contextSlop';
    const source=sources?.find(p=>(!context||p.persistent)&&p.text.includes(key));
    if(sources&&!source){
      unsupported('Excerpt not found in '+(context?'persistent ':'')+'card text. Quote an exact passage.');continue;
    }
    if(context && (typeof item.shorter!=='string'||matchKey(item.shorter).length>=key.length)){
      unsupported('Context Slop requires a shorter edit or an empty string for deletion.');continue;
    }
    // A passage can support two independently explained criterion failures.
    // Slop indices need their own evidence, never a recycled deduction.
    const repeated=findings.some(f=>{
      if(matchKey(f.quote)!==key)return false;
      const usesIndex=[owner,f.owner].some(k=>k==='slop'||k==='contextSlop');
      return f.impact===impact || (usesIndex && f.owner!==owner);
    });
    if(repeated){unsupported('Duplicate deduction. Use a single scoring owner or independently support a different failure.');continue;}
    findings.push({owner,quote,impact,critical:item.critical,
      ...(source ? {field:source.label} : {}),...(context ? {shorter:item.shorter} : {})});
  }
  for(const [id,c] of criteria){
    if(c.score>=6&&findings.some(f=>f.owner===id&&f.critical))errors.push(EVIDENCE+id+' has a critical finding but scores 6 or higher.');
    if(c.score<6&&!findings.some(f=>f.owner===id))errors.push(EVIDENCE+id+' below 6 requires a located finding.');
  }
  for(const [id,value] of Object.entries({slop,contextSlop})){
    if(!value)continue;
    const n=findings.filter(f=>f.owner===id).length;
    if(value.score>0&&(!n||noDefect(value.evidence)))errors.push(EVIDENCE+id+' above zero needs its own supported finding and severity explanation.');
    if(value.score===0&&n)errors.push(EVIDENCE+id+' is zero but has deductions.');
    if(id==='contextSlop'){
      if(n>2)errors.push(EVIDENCE+'Use one or two Context Slop edits.');
      if((value.score===0)!==(value.removablePercent.max===0))errors.push(EVIDENCE+'Context Slop score and removable percentage disagree about whether any waste exists.');
    }
  }
  return {findings,errors};
}
