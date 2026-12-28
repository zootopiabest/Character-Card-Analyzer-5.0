import test from "node:test";
import assert from "node:assert/strict";
import {fetchCustomModels,complete} from "../src/providers.js";
import {mountCustomModelBrowser} from "../src/model-browser.js";

const baseUrl="https://provider.example/api/v1";
const key="FAKE_KEY";

test("custom discovery makes one authenticated GET and accepts IDs without OpenRouter formatting",async t=>{
  const get=t.mock.method(globalThis,"fetch",async()=>Response.json({data:[
    {id:" plain-model "},{id:"plain-model"},{id:"org/other",name:"Other"},{id:"model:8b"},
    null,{id:12},{id:" "},{id:"bad\nid"}
  ]}));
  const models=await fetchCustomModels({baseUrl:baseUrl+"/chat/completions/",key:" "+key+" "});
  assert.deepEqual(models,[
    {id:"plain-model",name:"plain-model"},{id:"org/other",name:"Other"},{id:"model:8b",name:"model:8b"}
  ]);
  assert.equal(get.mock.callCount(),1);
  const [url,options]=get.mock.calls[0].arguments;
  assert.equal(url,baseUrl+"/models");
  assert.equal(options.method,"GET");
  assert.equal(options.headers.Authorization,"Bearer "+key);
  assert.equal(options.body,undefined);
  assert.equal(options.cache,"no-store");
  assert.equal(options.credentials,"omit");
});

test("local and public catalogs work without a key and tolerate common list formats",async t=>{
  const replies=[{models:[{name:"local:8b"},{model:"server/test"}]},["local:8b","server/test"]];
  const get=t.mock.method(globalThis,"fetch",async()=>Response.json(replies.shift()));
  for(const root of ["http://localhost:1234/v1/","http://127.0.0.1:8000/v1/models"]) {
    const models=await fetchCustomModels({baseUrl:root,key:"  "});
    assert.deepEqual(models.map(m=>m.id),["local:8b","server/test"]);
    const [url,options]=get.mock.calls.at(-1).arguments;
    assert.equal(url,new URL("/v1/models",root).href);
    assert.equal(options.headers.Authorization,undefined);
  }
});

test("custom discovery and completions agree on the API root and use exact custom IDs",async t=>{
  const fetch=t.mock.method(globalThis,"fetch",async(url)=>url.endsWith("/models")
    ?Response.json({data:[{id:"~org/latest"}]})
    :Response.json({choices:[{message:{content:"OK"}}]}));
  const config={provider:"custom",baseUrl:baseUrl+"/models/",key};
  const [model]=await fetchCustomModels(config);
  await complete({...config,model:model.id},"system","card");
  assert.deepEqual(fetch.mock.calls.map(c=>c.arguments[0]),[baseUrl+"/models",baseUrl+"/chat/completions"]);
  assert.equal(JSON.parse(fetch.mock.calls[1].arguments[1].body).model,model.id);
});

test("reject unusable custom endpoints before sending a key",async t=>{
  const get=t.mock.method(globalThis,"fetch",async()=>{throw Error("unexpected request");});
  for(const url of ["","garbage","http://localhost.example/v1","http://localhost@evil.example","https://user:pass@provider.example","file:///etc"]) {
    await assert.rejects(fetchCustomModels({baseUrl:url,key}),/custom API/i);
  }
  assert.equal(get.mock.callCount(),0);
});

test("custom catalog failures are actionable and never echo credentials or retry",async t=>{
  const replies=[
    [()=>new Response(key,{status:401}),/401.*API key/],
    [()=>new Response(key,{status:404}),/404.*base URL/],
    [()=>new Response("<html>"+key),/valid JSON/],
    [()=>Response.json({data:[]}),/no model IDs/],
    [()=>Response.json({error:key}),/Unrecognized model list/],
    [()=>{throw Error(key);},/CORS/]
  ];
  let index=0;
  const get=t.mock.method(globalThis,"fetch",async()=>replies[index++][0]());
  for(const [,pattern] of replies) {
    await assert.rejects(fetchCustomModels({baseUrl,key}),error=>{
      assert.match(error.message,pattern);
      assert.ok(!error.message.includes(key));
      return true;
    });
  }
  assert.equal(get.mock.callCount(),replies.length);
});

test("only a button press fetches models and edits invalidate stale results without changing the ID",async t=>{
  const requests=[];
  t.mock.method(globalThis,"fetch",(_,opts)=>new Promise(resolve=>requests.push({resolve,signal:opts.signal})));
  const fields={};
  const element=id=>fields[id]??={
    value:"",handlers:{},classList:{toggle(){}},addEventListener(type,fn){this.handlers[type]=fn;},
    setAttribute(){},replaceChildren(){this.innerHTML="";},querySelectorAll(){return [];}
  };
  globalThis.document={getElementById:element};
  t.after(()=>{delete globalThis.document;});
  element("provider").value="custom";
  element("apiBase").value=baseUrl;
  let id="manual";
  mountCustomModelBrowser({getModel:()=>id,onSelect:next=>{id=next;}});
  const button=element("fetchCustomModels"), list=element("customModelList");
  assert.equal(requests.length,0);
  const stale=button.handlers.click();
  assert.equal(button.disabled,true);
  await button.handlers.click();
  assert.equal(requests.length,1);
  element("apiKey").handlers.input();
  assert.equal(requests[0].signal.aborted,true);
  const current=button.handlers.click();
  requests[0].resolve(Response.json({data:["stale"]}));
  await stale;
  assert.equal(button.disabled,true);
  requests[1].resolve(Response.json({data:["new","<img src=x>",{id:"found",name:"Pretty Model"}]}));
  await current;
  assert.equal(button.disabled,false);
  assert.equal(id,"manual");
  assert.doesNotMatch(list.innerHTML,/stale|<img/);
  assert.match(list.innerHTML,/&lt;img/);
  const search=element("customModelSearch");
  search.value="pretty";
  search.handlers.input();
  assert.match(list.innerHTML,/data-model="found"/);
  assert.doesNotMatch(list.innerHTML,/data-model="new"/);
  list.handlers.click({target:{closest:()=>({dataset:{model:"found"}})}});
  assert.equal(id,"found");
  element("apiBase").handlers.input();
  assert.equal(list.hidden,true);
  assert.equal(search.value,"");
  assert.equal(requests.length,2);
});
