import { CACHE_KEY, CACHE_MAX_AGE_MS, FAVORITES_KEY, hasCatalogModels, normalizeFavoriteIds,
  reconcileFavorites, toBrowserModels, catalogAuthors, filterAndSortModels, formatPrice,
  fetchOpenRouterCatalog } from "./openrouter-models.js?v=5.7.5";
import { fetchCustomModels } from "./providers.js?v=5.7.5";

const safe=value=>String(value??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const FAVORITES="__favorites__";
export function mountCustomModelBrowser({getModel,onSelect}) {
  const $=id=>document.getElementById(id);
  const button=$("fetchCustomModels"), search=$("customModelSearch");
  const list=$("customModelList"), status=$("customModelStatus");
  let models=[], pending=null;

  function syncSelection() {
    const id=getModel();
    for (const pick of list.querySelectorAll("[data-model]")) {
      const selected=pick.dataset.model===id;
      pick.classList.toggle("selected",selected);
      pick.setAttribute("aria-pressed",String(selected));
    }
    if (models.length) {
      const count=list.childElementCount;
      status.textContent=(count ? count+" of "+models.length+" shown" : "No matching models") +
        (id ? " · Selected: "+id : " · Choose a model to fill in Model ID.");
    }
  }
  function render() {
    const visible=filterAndSortModels(models,{query:search.value,sort:"name"});
    list.innerHTML=visible.map(({id,name})=>
      '<button type="button" class="model-card" data-model="'+safe(id)+'">'+safe(id)+
      (name===id ? "" : "<small>"+safe(name)+"</small>")+"</button>").join("");
    list.hidden=!visible.length;
    list.scrollTop=0;
    syncSelection();
  }
  function setLoading(loading) {
    button.disabled=loading;
    button.textContent=loading ? "Fetching…" : "Fetch Models";
    list.setAttribute("aria-busy",String(loading));
  }
  function reset() {
    pending?.abort();
    pending=null;
    models=[];
    search.value="";
    search.hidden=list.hidden=true;
    list.replaceChildren();
    status.textContent="";
    status.classList.toggle("catalog-error",false);
    setLoading(false);
  }
  button.addEventListener("click",async()=>{
    if (pending || $("provider").value!=="custom") return;
    reset();
    const controller=new AbortController();
    pending=controller;
    setLoading(true);
    status.textContent="Fetching models…";
    try {
      const results=await fetchCustomModels({baseUrl:$("apiBase").value,key:$("apiKey").value,signal:controller.signal});
      if (controller.signal.aborted) return;
      models=results;
      search.hidden=false;
      render();
    } catch (error) {
      if (controller.signal.aborted) return;
      status.textContent=error.message;
      status.classList.toggle("catalog-error",true);
    } finally {
      if (pending===controller) { pending=null; setLoading(false); }
    }
  });
  search.addEventListener("input",render);
  list.addEventListener("click",event=>{
    const pick=event.target.closest("button[data-model]");
    if (pick) onSelect(pick.dataset.model);
  });
  for (const id of ["apiBase","apiKey"]) $(id).addEventListener("input",reset);
  return {reset,syncSelection};
}

export function mountModelBrowser({getModel,onSelect}) {
  const $=id=>document.getElementById(id);
  let cache=null,loading=false,error="",started=false,infoOpen=null,removedCount=0;
  let favorites=[];
  try {favorites=normalizeFavoriteIds(JSON.parse(localStorage.getItem(FAVORITES_KEY)||"[]"));}catch{}
  let author=favorites.length?FAVORITES:null;
  let sort="newest",descending=true;
  try {
    const saved=JSON.parse(localStorage.getItem(CACHE_KEY)||"null");
    if(Number.isFinite(saved?.fetchedAt) && hasCatalogModels(saved?.models)) cache=saved;
  } catch {}
  const catalog=()=>toBrowserModels(cache?.models);
  function saveFavorites() {
    try {localStorage.setItem(FAVORITES_KEY,JSON.stringify(favorites));}catch{}
  }
  const chip=(label,action,value,active)=>'<button type="button" class="model-chip'+(active?' active':'')+'" data-action="'+action+'" data-value="'+safe(value)+'" aria-pressed="'+active+'">'+safe(label)+'</button>';
  function renderFilters() {
    const scroller=$("modelAuthors"),position=scroller.scrollLeft;
    scroller.innerHTML=chip("★ Favorites","author",FAVORITES,author===FAVORITES)+
      chip("All providers","author","",author===null)+
      catalogAuthors(catalog()).map(a=>chip(a,"author",a,author===a)).join("");
    scroller.scrollLeft=position;
    $("modelSortControls").hidden=false;
    $("modelSorts").innerHTML=[["newest","Newest"],["context","Context length"],["name","Name"]]
      .map(([value,label])=>chip(label,"sort",value,sort===value)).join("");
    $("modelSortDirection").textContent=descending?"↓":"↑";
    $("modelSortDirection").setAttribute("aria-label","Reverse sort order (currently "+
      (sort==="name"?(descending?"A to Z":"Z to A"):(descending?"descending":"ascending"))+")");
  }
  function syncSelection() {
    const id=getModel();
    const label=catalog().find(m=>m.id===id)?.name || id;
    const unavailable=cache?.models?.some(m=>m?.id===id && m.expiration_date!=null);
    $("selectedModel").textContent=label+(label!==id?" ("+id+")":"")+(unavailable?" · Deprecated; choose another model":"");
    for(const button of $("modelList").querySelectorAll("[data-model]")) {
      const selected=button.dataset.model===id;
      button.setAttribute("aria-pressed",String(selected));
      button.closest(".model-card").classList.toggle("selected",selected);
    }
  }
  function renderList() {
    const list=$("modelList"),position=list.scrollTop,query=$("modelSearch").value;
    const onlyFavorites=author===FAVORITES;
    const available=catalog();
    const visible=filterAndSortModels(onlyFavorites?available.filter(m=>favorites.includes(m.id)):available,
      {query,author:onlyFavorites?null:author,sort,descending});
    list.innerHTML=visible.map((m,i)=>{
      const selected=m.id===getModel(),expanded=infoOpen===m.id,favorite=favorites.includes(m.id);
      const metrics='<div class="model-metrics"><span class="context-pill">'+m.contextLength.toLocaleString()+' tokens</span><span>In <b>'+formatPrice(m.inputPrice)+'</b></span><span>Out <b>'+formatPrice(m.outputPrice)+'</b></span>'+(m.vision?'<span>▧ Reads images</span>':'')+'</div>';
      return '<article class="model-card'+(selected?' selected':'')+'"><div class="model-row"><button type="button" class="model-pick" data-model="'+safe(m.id)+'" aria-pressed="'+selected+'"><strong>'+safe(m.name)+'</strong><small>'+safe(m.author)+'</small>'+metrics+'</button>'+
        '<button type="button" class="model-info model-favorite'+(favorite?' favorited':'')+'" data-favorite="'+safe(m.id)+'" aria-label="'+safe((favorite?'Remove from favorites: ':'Add to favorites: ')+m.name)+'" aria-pressed="'+favorite+'" title="'+(favorite?'Remove from favorites':'Add to favorites')+'">'+(favorite?'★':'☆')+'</button>'+
        '<button type="button" class="model-info" data-info="'+safe(m.id)+'" aria-label="About '+safe(m.name)+'" aria-expanded="'+expanded+'" aria-controls="model-details-'+i+'">i</button></div>'+
        '<div class="model-description" id="model-details-'+i+'"'+(expanded?'':' hidden')+'><code>'+safe(m.id)+'</code><p>'+safe(m.description||'No description available.')+'</p><small>Prices are USD per million tokens.</small></div></article>';
    }).join("") || '<p class="micro model-empty">'+(loading?'Loading OpenRouter’s model list…':onlyFavorites&&!favorites.length?'No favorites yet. Choose All providers and tap a star to save a model.':!cache?'Model list unavailable. Refresh the list or enter a model ID above.':'No models match your search.')+'</p>';
    list.scrollTop=position;
    $("modelCount").textContent=visible.length+" "+(onlyFavorites?'favorites':'models')+" shown";
    syncSelection();
  }
  function renderStatus() {
    $("catalogStatus").textContent=error || (cache?catalog().length+" models · updated "+new Date(cache.fetchedAt).toLocaleDateString()+(removedCount?" · "+removedCount+" unavailable or deprecated favorite(s) removed":""):loading?'Loading catalog…':'');
    $("catalogStatus").classList.toggle("catalog-error",Boolean(error));
    $("refreshModels").disabled=loading;
    $("refreshModels").textContent=loading?'Refreshing…':'↻ Refresh list';
    $("modelList").setAttribute("aria-busy",String(loading));
  }
  async function load() {
    if(loading)return;
    loading=true;error="";removedCount=0;renderStatus();renderList();
    try {
      const models=await fetchOpenRouterCatalog();
      const next=reconcileFavorites(favorites,models);
      removedCount=favorites.length-next.length;
      favorites=next;saveFavorites();
      cache={fetchedAt:Date.now(),models};
      try {localStorage.setItem(CACHE_KEY,JSON.stringify(cache));}catch{}
      if(author!==FAVORITES && author && !catalogAuthors(catalog()).includes(author))author=null;
    } catch(e) {error=e.message+(cache?' Showing the saved catalog.':'');}
    finally {loading=false;renderFilters();renderList();renderStatus();}
  }
  $("modelSearch").addEventListener("input",()=>{ $("modelList").scrollTop=0;renderList(); });
  $("openRouterBrowser").addEventListener("click",event=>{
    const button=event.target.closest("button"); if(!button)return;
    if(button.dataset.model) {onSelect(button.dataset.model);syncSelection();}
    else if(button.dataset.favorite) {
      const id=button.dataset.favorite;
      if(!catalog().some(m=>m.id===id))return;
      favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];
      saveFavorites();renderList();
      const replacement=[...$("modelList").querySelectorAll("[data-favorite]")].find(b=>b.dataset.favorite===id);
      (replacement||$("modelAuthors").querySelector('[data-value="'+FAVORITES+'"]'))?.focus({preventScroll:true});
    }
    else if(button.dataset.info) {infoOpen=infoOpen===button.dataset.info?null:button.dataset.info;renderList();
      [...$("modelList").querySelectorAll("[data-info]")].find(b=>b.dataset.info===button.dataset.info)?.focus({preventScroll:true});
    }
    else if(button.dataset.action) {
      if(button.dataset.action==="author") author=button.dataset.value||null;
      else if(button.dataset.action==="sort") sort=button.dataset.value;
      $("modelList").scrollTop=0;renderFilters();renderList();
      [...$("openRouterBrowser").querySelectorAll("[data-action]")].find(b=>b.dataset.action===button.dataset.action && b.dataset.value===button.dataset.value)?.focus({preventScroll:true});
    }
  });
  $("modelSortDirection").addEventListener("click",()=>{descending=!descending;renderFilters();renderList();});
  $("refreshModels").addEventListener("click",load);
  function refreshIfStale() {
    if(!cache || Date.now()-cache.fetchedAt>=CACHE_MAX_AGE_MS)void load();
  }
  document.addEventListener("visibilitychange",()=>{
    if(started && !document.hidden && !$("openRouterBrowser").hidden && $("modelSettings").open)refreshIfStale();
  });
  renderFilters();renderList();renderStatus();
  return {syncSelection,activate() {
    syncSelection();
    if(!started) {started=true;void load();}
    else refreshIfStale();
  }};
}
