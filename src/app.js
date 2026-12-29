import {parseCard,greetingsOf} from "./card-context.js?v=5.8";
import { mountImmersionPanel } from "./immersion-panel.js?v=5.8";
import { mountModelBrowser, mountCustomModelBrowser } from "./model-browser.js?v=5.8";
import { CACHE_KEY } from "./openrouter-models.js?v=5.8";
import { PROVIDERS, DEFAULT_MODEL, prepareRun } from "./providers.js?v=5.8";
import { SPECIALISTS, SPECIALIST_KEYS } from "./rubrics/specialists.js?v=5.8";
import { importCardFile, importPortrait } from "./importer.js?v=5.8";
import { classifyCard, runSingle, runComparison } from "./evaluator.js?v=5.8";
import { renderAudit, renderComparison, reportToMarkdown, downloadText } from "./report.js?v=5.8";
import { APP_VERSION } from "./version.js?v=5.8";
import {planEstimate,priceForModel,estimatePricing,formatUSD} from './cost-estimate.js?v=5.8';
import {saveReport,allReports,pinReport,removeReport,clearReports,exportAllReports} from './report-history.js?v=5.8';
import {lintCard} from './static-lint.js?v=5.8';
import {mountFieldEditor} from './field-editor.js?v=5.8';
import {diffCardFields} from './card-diff.js?v=5.8';
import {mountOutputReview} from './output-review.js?v=5.8';

const $ = (id) => document.getElementById(id);
let modelBrowser=null,customModelBrowser=null,activeProvider=null,immersionPanel=null,outputReview=null;const fieldEditors={};
let mode = "single", result = null, resultMode = "single", cardImage = null, busy = false;
let failedRawResponse = null;
let runId=0,runController=null;let historyItems=[];
const imported={A:null,B:null},importIds={A:0,B:0};let portraitImportId=0;
function cardFor(letter){
  const text=$('card'+letter).value,cached=imported[letter];
  return cached&&cached.text===text?cached.card:parseCard(text);
}
function updateRequestPlan(){
  const letters=mode==='compare'?['A','B']:['A'];let classifications=0,diagnostics=0;const warnings=[],detected=[];
  for(const letter of letters){
    if($('primary'+letter).value==='auto'||$('secondary'+letter).value==='auto')classifications++;
    try{
      const card=cardFor(letter),n=greetingsOf(card).length;
      if($('separateGreetings').checked&&n>1)diagnostics+=n;
      const selections=immersionPanel?.snapshot()||{},selected=mode==='single'?selections.modules:letter==='A'?selections.modulesA:selections.modulesB;
      detected.push('Card '+letter+': '+n+' greeting'+(n===1?'':'s')+' detected'+(selected?.includes('greetingBreakdown')?' · '+n+' grade'+(n===1?'':'s')+' requested '+($('separateGreetings').checked&&n>1?'in separate requests':'in the main request'):''));
      for(const warning of lintCard(card))warnings.push('Card '+letter+': '+warning);
    }catch{}
  }
  $('requestPlan').textContent=(busy?'Next run: ':'Planned model requests: ')+(1+classifications+diagnostics)+' total · 1 main '+(mode==='compare'?'comparison':'audit')+' + '+classifications+' classification + '+diagnostics+' greeting diagnostics. Extras share these requests. No automatic retries.';
  $('greetingSummary').textContent=detected.join(' | ');
  try {
    const cards=letters.map(l=>cardFor(l));
    const extras=immersionPanel?.snapshot()||{};
    const cfg=readConfig();
    const plan=planEstimate({cards,mode,separateGreetings:$('separateGreetings').checked,
      selections:letters.map(l=>({primary:$('primary'+l).value,secondary:$('secondary'+l).value})),
      modules:mode==='single'?[extras.modules]:[extras.modulesA,extras.modulesB],hasImage:mode==='single'&&Boolean(cardImage),
      comparisonType:$('comparisonType').value,baseOutput:cfg.maxTokens,analyzerNotes:$('analyzerNotes').value});
    const flex=cfg.provider==="openrouter"&&cfg.flex;
    const estimate=flex?null:estimatePricing(plan,priceForModel(cfg.provider,cfg.model));
    $('costEstimate').textContent='Approx. '+plan.inputTokens.toLocaleString()+' input tokens · '+plan.maxOutputTokens.toLocaleString()+' total output-token ceiling across '+plan.requestCount+' calls'+(estimate?' · estimated input '+formatUSD(estimate.input)+' · estimated text budget at output limit '+formatUSD(estimate.ceiling):flex?' · Flex pricing varies by endpoint; tier-specific estimate unavailable':' · price unavailable for selected provider/model')+'. Based on prompt text. Token counts vary.'+
      (classifications?' Auto slots estimated as character primary or no secondary.':'')+
      (mode==='single'&&cardImage?' Image input excluded.':'');
  }catch{$('costEstimate').textContent='Cost estimate unavailable until inputs can be parsed.';}
  $('inputWarnings').textContent=[...new Set(warnings)].join(' ');$('inputWarnings').hidden=!warnings.length;
}
function cancelRun(message='Audit cancelled. No further requests will start. Already-started provider work may still be billed.'){
  runId++;runController?.abort(new DOMException('Audit cancelled.','AbortError'));runController=null;
  setBusy(false);status(message);
}
function resetRawResponse() {
  failedRawResponse = null;
  $("saveFailedResponse").hidden = true;
}
const storeKey = "card-analyzer-5-settings";
let settings = {};
try { settings = JSON.parse(localStorage.getItem(storeKey)||"{}") || {}; } catch {}
const keys = (()=>{try{return JSON.parse(localStorage.getItem(storeKey+"-keys")||"{}")||{}}catch{return {}}})();

function status(message, error = false) {
  const el=$("status");el.hidden=!message;el.textContent=message;el.classList.toggle("error",error);
}
function setBusy(v) {
  busy=v;$("analyzeButton").disabled=v;$("cancelButton").hidden=!v;
  $("analyzeButton").textContent=v ? "Analyzing…" : mode==="compare" ? "Compare cards ↗" : "Run audit ↗";
  updateRequestPlan();
}
function populateSelector(id, primary) {
  const el=$(id);
  el.innerHTML = primary
    ? '<option value="auto">Auto-detect (extra API call)</option>'
    : '<option value="auto">Auto-select (extra API call)</option><option value="none">No secondary rubric</option>';
  for(const key of SPECIALIST_KEYS) {
    const opt=document.createElement("option");opt.value=key;opt.textContent=SPECIALISTS[key].label;el.appendChild(opt);
  }
  if(!primary) el.value="auto";
}
function readConfig() {
  return {
    provider:$("provider").value, model:$("model").value.trim(), key:$("apiKey").value.trim(),
    baseUrl:$("apiBase").value.trim(), maxTokens:Number($("maxTokens").value)||16384,
    reasoningEffort:$("reasoningEffort").value||"default",
    flex:$("flexProcessing").checked===true
  };
}
function updateReasoningHint() {
  const hint=$("reasoningHint"),effort=$("reasoningEffort").value,modelId=$("model").value.trim();
  const caveat="Not every OpenRouter model accepts adjustable reasoning or every effort level. Unsupported choices may be ignored or rejected. Reasoning uses output tokens and can reduce the space left for the report.";
  let detail="",warning=false;
  try {
    const catalog=JSON.parse(localStorage.getItem(CACHE_KEY)||"null")?.models;
    const model=Array.isArray(catalog)?catalog.find(m=>m?.id===modelId):null;
    const capabilities=model?.reasoning;
    if(effort!=="default" && capabilities?.mandatory && effort==="none") {
      detail="This model requires reasoning and cannot use None. Choose Model default or a supported level. ";warning=true;
    } else if(effort!=="default" && Array.isArray(capabilities?.supported_efforts) && !capabilities.supported_efforts.includes(effort)) {
      detail="The catalog does not list "+effort+" for this model (available: "+(capabilities.supported_efforts.join(", ")||"none listed")+"). ";warning=true;
    } else if(effort!=="default" && model && !capabilities) {
      detail="This model does not advertise adjustable reasoning in the OpenRouter catalog. ";warning=true;
    }
  } catch {}
  hint.textContent=detail+caveat;
  hint.classList.toggle("reasoning-warning",warning);
}
function updateModelSummary() {
  $("modelSettingsSummary").textContent=PROVIDERS[$("provider").value].label+" · "+($("model").value.trim()||"Choose a model")+($("provider").value==="openrouter"&&$("flexProcessing").checked?" · Flex":"");
  if (activeProvider==="openrouter") modelBrowser?.syncSelection();
  if (activeProvider==="custom") customModelBrowser?.syncSelection();
  updateReasoningHint();
}
function persistSettings(providerOverride) {
  try {
    const cfg=readConfig();
    if(providerOverride) cfg.provider=providerOverride;
    settings.providers=settings.providers||{};
    settings.providers[cfg.provider]={model:cfg.model,baseUrl:cfg.baseUrl,maxTokens:cfg.maxTokens,reasoningEffort:cfg.reasoningEffort,flex:cfg.provider==="openrouter"&&cfg.flex};
    settings.provider=cfg.provider;settings.modelSettingsOpen=$("modelSettings").open;settings.rememberKey=$("rememberKey").checked;
    settings.separateGreetings=$("separateGreetings").checked;
    localStorage.setItem(storeKey,JSON.stringify(settings));
    if(settings.rememberKey) {keys[cfg.provider]=cfg.key;localStorage.setItem(storeKey+"-keys",JSON.stringify(keys));}
    else { localStorage.removeItem(storeKey+"-keys"); for(const p of Object.keys(keys)) delete keys[p]; }
  } catch(e) {status("Browser storage unavailable: "+e.message,true);}
}
function loadProvider(provider) {
  activeProvider=provider;
  const saved=settings.providers?.[provider]||{};
  $("model").value=saved.model ?? DEFAULT_MODEL(provider);
  $("apiBase").value=saved.baseUrl || "";
  $("maxTokens").value=(settings.outputLimits||{})[mode]||(mode==="compare"?32768:16384);
  $("reasoningEffort").value=saved.reasoningEffort||"default";
  $("reasoningSettingsWrap").hidden=provider!=="openrouter";
  $("flexProcessing").checked=provider==="openrouter"&&saved.flex===true;
  $("flexSettingsWrap").hidden=provider!=="openrouter";
  $("apiKey").value=$("rememberKey").checked ? (keys[provider]||"") : "";
  $("customBaseWrap").hidden=provider!=="custom";
  customModelBrowser?.reset();
  $("customModelBrowser").hidden=provider!=="custom";
  $("openRouterBrowser").hidden=provider!=="openrouter";
  $("modelBrowserHint").hidden=provider!=="openrouter" && provider!=="custom";
  updateModelSummary();
  if(provider==="openrouter" && $("modelSettings").open) modelBrowser?.activate();
}
function setMode(next) {
  const previousMode=mode;
  mode=next;
  document.querySelectorAll("[data-mode]").forEach((btn)=>{
    btn.classList.toggle("active",btn.dataset.mode===mode);
    btn.setAttribute("aria-selected",String(btn.dataset.mode===mode));
  });
  $("comparisonInputs").hidden=mode!=="compare";
  $("classificationB").hidden=mode!=="compare";
  $("artworkSettings").hidden=mode==="compare";
  immersionPanel?.setMode(mode);
  if (!busy) $("analyzeButton").textContent=mode==="compare"?"Compare cards ↗":"Run audit ↗";
  if(!busy){resetRawResponse();status("");}
  const limits=settings.outputLimits||{}; // Remember a manual limit for each mode.
  limits[previousMode]=Number($('maxTokens').value)||16384;
  settings.outputLimits=limits;
  $('maxTokens').value=limits[next] || (next==='compare'?32768:16384);
  updateRequestPlan();
}
function setCardText(which,text,filename="") {
  $("card"+which).value=text;fieldEditors[which]?.refresh();
  $("count"+which).textContent=text.length.toLocaleString()+" characters";
  $("fileLabel"+which).textContent=filename||"JSON · Markdown · Text · PNG · CharX";
}
function setImage(data,label) {
  cardImage=data;
  $("portraitPreview").hidden=!data;
  if(data) $("portraitPreview").src=data;
  else $("portraitPreview").removeAttribute("src");
  $("artFileLabel").textContent=label||"No image selected";
  updateRequestPlan();
}
function escapeHtml(v) {
  return String(v).replaceAll("&","&amp;").replaceAll("<","&lt;")
    .replaceAll(">","&gt;").replaceAll('"',"&quot;");
}
function classifyLabel(kind) {
  return SPECIALISTS[kind.primary].label +
    (kind.secondary?" + "+SPECIALISTS[kind.secondary].label:"") +
    (kind.scope && kind.scope!=="unspecified"?" · "+kind.scope:"") +
    (kind.reason?" · "+kind.reason:"");
}
async function resolveKind(config,text,selection,analyzerNotes="",targetCard=null) {
  const {primary:prim,secondary:sec}=selection;
  const guessed=(prim==="auto"||sec==="auto")?await classifyCard(config,text,analyzerNotes,targetCard):null;
  const primary=prim==="auto"?guessed.primary:prim;
  const secondary=sec==="none"?null:sec==="auto"?(guessed?.secondary||null):sec;
  return { primary,secondary:secondary===primary?null:secondary,
    scope:guessed?.scope||"unspecified",reason:guessed?.reason||"Manual selection" };
}
function displayResult(data,ka,kb,usedMode) {
  result=data;resultMode=usedMode;
  $("results").hidden=false;
  $('resultIdentity').textContent='Result for '+(data.run?.inputs||[]).map((input,i)=>(usedMode==='compare'?'Card '+(i?'B':'A')+': ':'')+input.label).join(' · ')+' · '+(data.run?.startedAt||'')+' · '+(data.run?.resolvedModel||'')+' · Inputs and selections captured when Run was pressed.';
  $("classificationSummary").innerHTML='<div class="classify-display"><b>Rubrics chosen</b><p>Card A: '+
    escapeHtml(classifyLabel(ka))+'</p>'+(kb?'<p>Card B: '+escapeHtml(classifyLabel(kb))+'</p>':"")+'</div>';
  $("resultContent").innerHTML=usedMode==="single"?renderAudit(data):renderComparison(data);
  $("results").scrollIntoView({behavior:"smooth",block:"start"});
}
async function run() {
  if(busy)return;
  const rawConfig=readConfig(),usedMode=mode;
  const selections=['A','B'].map(letter=>({primary:$('primary'+letter).value,secondary:$('secondary'+letter).value}));
  const optionals={...immersionPanel.snapshot(),separateGreetings:$('separateGreetings').checked,analyzerNotes:$('analyzerNotes').value.trim(),
    inputLabels:['A','B'].map(letter=>imported[letter]?.text===$('card'+letter).value?imported[letter].filename:'Pasted Card '+letter)};
  const comparisonType=$('comparisonType').value,image=cardImage;
  let a,b;
  try{a=cardFor('A');b=usedMode==='compare'?cardFor('B'):null;}
  catch(error){status(error.message,true);return;}
  const id=++runId;runController=new AbortController();const controller=runController;
  resetRawResponse();persistSettings();$('results').hidden=true;setBusy(true);
  status('Preparing the selected model and rubric…');
  try{
    const plan=planEstimate({cards:usedMode==='compare'?[a,b]:[a],selections,comparisonType,
      separateGreetings:optionals.separateGreetings,hasImage:usedMode==='single'&&Boolean(image),
      modules:usedMode==='compare'?[optionals.modulesA,optionals.modulesB]:[optionals.modules],
      baseOutput:rawConfig.maxTokens,analyzerNotes:optionals.analyzerNotes});
    const cfg=await prepareRun({...rawConfig,maxTokens:plan.mainOutput,signal:controller.signal,onOutputIssue:outputReview.review});
    const ka=await resolveKind(cfg,a,selections[0],optionals.analyzerNotes,usedMode==='compare'?'A':null);
    const kb=usedMode==='compare'?await resolveKind(cfg,b,selections[1],optionals.analyzerNotes,'B'):null;
    if(id!==runId)return;
    status('Scoring the captured inputs. Any separate greeting diagnostics follow the main audit.');
    const data=usedMode==='single'?await runSingle(cfg,a,ka,image,optionals.modules,optionals)
      :await runComparison(cfg,a,ka,b,kb,comparisonType,optionals);
    if(id!==runId)return;
    if(usedMode==='compare'&&comparisonType==='remake')data.fieldDiff=diffCardFields(a,b);
    displayResult(data,ka,kb,usedMode);
    let historyError='';
    try{await saveReport(data,usedMode,ka,kb);await refreshHistory();}
    catch(error){historyError=' Local history save failed: '+error.message;}
    const incomplete=usedMode==='single'?data.incomplete:data.cardA.incomplete||data.cardB.incomplete||data.comparisonWarnings.length;
    const diagnosticIncomplete=usedMode==='single'?Boolean(data.greetingBreakdownIncomplete||data.optionalWarnings?.length):
      [data.cardA,data.cardB].some(c=>c.greetingBreakdownIncomplete||c.optionalWarnings?.length);
    const recoveryNote=data.run.outputRepairs?.length?' '+data.run.outputRepairs.length+' response(s) recovered or reviewed.':'';
    status((incomplete||diagnosticIncomplete?'Audit partially complete. Some required or optional results are missing.':'Audit complete. '+data.run.requestCount+' model request(s).')+recoveryNote+(historyError||' Saved locally; no analyzer server stores reports.'),Boolean(historyError));
  }catch(error){
    if(id!==runId)return;
    controller.abort(error);
    failedRawResponse=typeof error.rawResponse==='string'&&error.rawResponse?error.rawResponse:null;
    $('saveFailedResponse').hidden=!failedRawResponse;
    status(error.message||String(error),true);
  }finally{if(id===runId){runController=null;setBusy(false);}}
}
async function refreshHistory(){
  try{
    historyItems=await allReports();const list=$('historyList');list.replaceChildren();
    if(!historyItems.length){list.textContent='No reports saved yet. Completed audits are archived automatically.';return;}
    for(const item of historyItems){
      const row=document.createElement('div');row.className='history-row';
      const title=document.createElement('span');title.textContent=item.label+' · '+new Date(item.createdAt).toLocaleString()+' · '+(item.mode==='compare'?'Comparison':'Audit');row.append(title);
      for(const [action,word] of [['open','Open'],['pin',item.pinned?'Unpin':'Pin'],['remove','Delete']]){
        const button=document.createElement('button');button.type='button';button.className='quiet-button';button.textContent=word;button.dataset.historyAction=action;button.dataset.historyId=item.id;row.append(button);
      }list.append(row);
    }
  }catch(error){$('historyList').textContent='Local history unavailable: '+error.message;}
}
function wireHistory(){
  $('historyList').addEventListener('click',async e=>{
    const button=e.target.closest('button[data-history-action]');if(!button)return;
    const entry=historyItems.find(x=>x.id===button.dataset.historyId);if(!entry)return;
    try{
      if(button.dataset.historyAction==='open'){displayResult(entry.report,entry.kindA,entry.kindB,entry.mode);status('Reopened local report · no API call.');}
      if(button.dataset.historyAction==='pin')await pinReport(entry.id,!entry.pinned);
      if(button.dataset.historyAction==='remove')await removeReport(entry.id);
      await refreshHistory();
    }catch(error){status('History action failed: '+error.message,true);}
  });
  $('exportHistory').addEventListener('click',async()=>{try{downloadText('analyzer-history.json',await exportAllReports(),'application/json');}catch(e){status(e.message,true);}});
  $('clearHistory').addEventListener('click',async()=>{
    if(!confirm('Delete all locally saved reports? This cannot be undone.'))return;
    try{await clearReports();await refreshHistory();}catch(e){status(e.message,true);}
  });
  void refreshHistory();
}
function wireFiles(which) {
  $("file"+which).addEventListener("change",async(e)=>{
    const file=e.target.files?.[0];if(!file)return;const id=++importIds[which],portraitId=which==="A"?++portraitImportId:null;
    try {
      status("Importing "+file.name+"…");
      const parsed=await importCardFile(file);
      if(id!==importIds[which])return;
      imported[which]=parsed;setCardText(which,parsed.text,parsed.filename);updateRequestPlan();
      if(which==="A"&&portraitId===portraitImportId) setImage(parsed.image,parsed.image?file.name:null);
      if(!busy)status("");
    } catch(err){if(id===importIds[which])status(err.message,true);}
    e.target.value="";
  });
  $("card"+which).addEventListener("input",()=> {
    importIds[which]++;$("count"+which).textContent=$("card"+which).value.length.toLocaleString()+" characters";updateRequestPlan();
  });
}
function init() {
  outputReview=mountOutputReview({getElement:$,status,onShow:issue=>{
    failedRawResponse=issue.rawResponse;$('saveFailedResponse').hidden=!failedRawResponse;
  }});
  immersionPanel=mountImmersionPanel({onStorageError:message=>status(message,true),onChange:updateRequestPlan});
  wireHistory();
  $('resultContent').addEventListener('click',event=>{
    const button=event.target.closest('button[data-report-tab]');if(!button)return;
    const selected=button.dataset.reportTab;
    for(const tab of $('resultContent').querySelectorAll('[data-report-tab]')){const active=tab.dataset.reportTab===selected;tab.classList.toggle('active',active);tab.setAttribute('aria-selected',String(active));}
    for(const panel of $('resultContent').querySelectorAll('[data-report-panel]'))panel.hidden=panel.dataset.reportPanel!==selected;
  });
  ["A","B"].forEach((l)=>{
    fieldEditors[l]=mountFieldEditor({which:l,onChange:()=>{importIds[l]++;$('count'+l).textContent=$('card'+l).value.length.toLocaleString()+' characters';updateRequestPlan();}});
    populateSelector("primary"+l,true);populateSelector("secondary"+l,false);wireFiles(l);
    for(const prefix of ["primary","secondary"])$(prefix+l).addEventListener("change",updateRequestPlan);
  });
  $("comparisonType").addEventListener("change",updateRequestPlan);
  $("analyzerNotes").addEventListener("input",updateRequestPlan);
  $("rememberKey").checked=Boolean(settings.rememberKey);
  $("separateGreetings").checked=settings.separateGreetings===true;
  $("provider").value=PROVIDERS[settings.provider]?settings.provider:"gemini";
  loadProvider($("provider").value);
  const modelSelection={getModel:()=>$("model").value.trim(),onSelect:id=>{
    $("model").value=id;persistSettings();updateModelSummary();updateRequestPlan();
  }};
  modelBrowser=mountModelBrowser(modelSelection);
  customModelBrowser=mountCustomModelBrowser(modelSelection);
  $("modelSettings").open=settings.modelSettingsOpen!==false;
  if($("provider").value==="openrouter" && $("modelSettings").open) modelBrowser.activate();
  $("modelSettings").addEventListener("toggle",()=>{
    persistSettings();
    if($("modelSettings").open && $("provider").value==="openrouter") modelBrowser.activate();
  });
  $("provider").addEventListener("change",(e)=>{
    persistSettings(activeProvider);loadProvider(e.target.value);persistSettings();
  });
  $("model").addEventListener("input",updateModelSummary);
  $("apiBase").addEventListener("change",()=>{
    // A remembered custom key belongs to the previous server.
    const previous=settings.providers?.custom?.baseUrl;
    if (activeProvider!=="custom" || !previous || !$("apiKey").value) return;
    try { if (new URL(previous).origin===new URL($("apiBase").value).origin) return; } catch {}
    $("apiKey").value="";
    $("customModelStatus").textContent="The API host changed. Enter a key for the new provider if needed.";
  });
  for(const id of ["model","apiKey","apiBase","maxTokens","reasoningEffort","flexProcessing","rememberKey","separateGreetings"]) {
    $(id).addEventListener("change",()=>{if(id==='maxTokens'){settings.outputLimits=settings.outputLimits||{};settings.outputLimits[mode]=Math.max(1024,Number($('maxTokens').value)||16384);}if(id==='reasoningEffort')updateReasoningHint();if(id==='flexProcessing')updateModelSummary();persistSettings();updateRequestPlan();});
  }
  document.querySelectorAll("[data-mode]").forEach((el)=>el.addEventListener("click",()=>setMode(el.dataset.mode)));
  $("analyzeButton").addEventListener("click",()=>run().catch((err)=>status(err.message,true)));
  $("cancelButton").addEventListener("click",()=>cancelRun());
  $("clearButton").addEventListener("click",()=>{
    cancelRun("");for(const letter of ["A","B"]){importIds[letter]++;imported[letter]=null;}portraitImportId++;
    setCardText("A","");setCardText("B","");$("analyzerNotes").value="";setImage(null);$("results").hidden=true;result=null;resetRawResponse();status("");updateRequestPlan();
  });
  $("artFile").addEventListener("change",async(e)=>{
    const id=++portraitImportId;
    try{const f=e.target.files?.[0];if(f){const data=await importPortrait(f);if(id===portraitImportId)setImage(data,f.name);}}catch(err){if(id===portraitImportId)status(err.message,true);}
    e.target.value="";
  });
  $("clearArt").addEventListener("click",()=>{portraitImportId++;setImage(null);});
  $("saveMarkdown").addEventListener("click",()=>{if(result)downloadText("card-analyzer-report.md",reportToMarkdown(result,resultMode),"text/markdown");});
  $("saveJson").addEventListener("click",()=>{if(result)downloadText("card-analyzer-report.json",JSON.stringify(result,null,2),"application/json");});
  $("saveFailedResponse").addEventListener("click",()=>{
    if(failedRawResponse) downloadText("card-analyzer-raw-model-response.txt",failedRawResponse,"text/plain");
  });
  mode='single';setMode('single');
  $("runtimeVersion").textContent = "Runtime " + APP_VERSION + " loaded · Modular grading";
}
init();

