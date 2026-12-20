const fs=require("node:fs"),assert=require("node:assert/strict"),vm=require("node:vm");
const src=fs.readFileSync("src/rules.js","utf8");
const add=vm.runInNewContext(src+"\naddRule");
for(const pad of ["","  "]){
 const original="proxy-groups: []\nrule-providers: {}\nrules:\n"+pad+"- MATCH,DIRECT\n";
 const out=add(original,"DOMAIN,foo.test,PROXY");
 assert.ok(out.endsWith(pad+"- DOMAIN,foo.test,PROXY\n"+pad+"- MATCH,DIRECT\n"));
 assert.throws(()=>add(out,"DOMAIN,foo.test,PROXY"));
 assert.throws(()=>add(original+"# END RB5009-PRIORITY-V1\n","DOMAIN,a.test,PROXY"));
 assert.throws(()=>add(original+"rules:\n","DOMAIN,a.test,PROXY"));
}
const types=vm.runInNewContext(src+"\ntypes");
const base="proxy-groups: []\nrules:\n- DOMAIN,old.test,DIRECT\n- MATCH,DIRECT\n";
const batch=(v,b=false)=>add(base,v,b);
for(const [t,l,x] of types){
 const line=t==="MATCH"?"MATCH,PROXY":t+","+x+","+(t==="SUB-RULE"?"child":"PROXY");
 assert.ok(batch(line,true).includes("- "+line),t);
}
for(const v of ["MATCH,PROXY","MATCH,DIRECT\nDOMAIN,a.test,PROXY","DOMAIN,old.test,PROXY","DOMAIN,a.test,DIRECT,src","DSCP,64,DIRECT","NOT,((NETWORK,UDP),(NETWORK,TCP)),PROXY","DST-PORT,65536,PROXY","NETWORK,tcp,DIRECT\nNETWORK,tcp,DIRECT","DOMAIN,z.test,PROXY\nbad: []"])assert.throws(()=>batch(v));
assert.ok(batch("rules:\n# comment\n- GEOIP,CN,DIRECT,src\n- IP-ASN,4134,PROXY,no-resolve").includes("DIRECT,src\n- IP-ASN"));
assert.ok(batch("DOMAIN-REGEX,^.*ku13.*\\.cc$,DIRECT").includes("ku13.*\\.cc$"));
console.log(types.length,"types and checks passed");

const nested="AND,((OR,((NETWORK,TCP),(NETWORK,UDP))),(DST-PORT,443)),🇺🇸 US-自动选择";
const expr="DOMAIN-REGEX,^.*ku13.*\\.cc$,DIRECT";
const check=add("proxy-groups: []\nrules:\n# BEGIN RB5009-PRIORITY-V1\n- GEOSITE,cn,DIRECT\n# END RB5009-PRIORITY-V1\n- RULE-SET,OCZH-Telegram,PROXY\n- MATCH,PROXY\nsub-rules:\n  home:\n    - MATCH,DIRECT\n",expr+"\n"+nested);
assert.ok(check.includes("V1\n- "+expr+"\n- "+nested+"\n- RULE-SET,OCZH-Telegram,PROXY\n- MATCH,PROXY\nsub-rules:"));
assert.ok(batch("MATCH,PROXY",true).endsWith("- MATCH,PROXY\n"));
assert.throws(()=>batch("NETWORK,tcp,PROXY\nNETWORK,wrong,PROXY"),/第 2 行/);
console.log("Nested conditions, priority and fallback passed");

(async()=>{
 const calls=[];
 let status=200;
 const lookup=vm.runInNewContext(src+"\nliveNames",{fetch:async(url,opt)=>{
   assert.equal(url,"/cgi-bin/oczh-groups");
   assert.equal(opt.method,"GET");assert.equal(opt.credentials,"same-origin");
   assert.equal(opt.mode,"same-origin");assert.ok(!opt.headers&&!opt.body);
   assert.equal(opt.cache,"no-store");assert.equal(opt.redirect,"error");
   calls.push(url);
   return {ok:status===200,status,json:async()=>({proxies:[{name:"组"+calls.length}]})};
 }});
 assert.equal((await lookup())[0],"组1");assert.equal((await lookup())[0],"组2");
 for(const [code,err] of [[401,/重新登录/],[404,/未找到/],[502,/内核/],[503,/不兼容/]]){
   status=code;await assert.rejects(lookup(),err);
 }
 console.log("Same-origin fresh group GET and failures passed");
})().catch(e=>{console.error(e);process.exitCode=1});
