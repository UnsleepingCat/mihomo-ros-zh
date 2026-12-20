  const types=[["DOMAIN", "完整域名", "api.example.com"],
    ["DOMAIN-SUFFIX", "域名后缀", "example.com"],
    ["DOMAIN-KEYWORD", "域名关键词", "sample"],
    ["DOMAIN-WILDCARD", "域名通配符", "*.example.???"],
    ["DOMAIN-REGEX", "域名正则表达式", "^.*ku13.*\\.cc$"],
    ["GEOSITE", "域名分类", "steam@cn"],
    ["IP-CIDR", "目标地址段", "203.0.113.0/24"],
    ["IP-CIDR6", "IPv6地址段（别名）", "2001:db8::/32"],
    ["IP-SUFFIX", "目标地址后缀", "192.0.2.9/8"],
    ["IP-ASN", "目标自治系统号", "13335"],
    ["GEOIP", "目标IP归属地", "CN"],
    ["SRC-GEOIP", "源IP归属地", "CN"],
    ["SRC-IP-ASN", "源自治系统号", "4134"],
    ["SRC-IP-CIDR", "源地址段", "192.0.2.9/32"],
    ["SRC-IP-SUFFIX", "源地址后缀", "192.0.2.9/8"],
    ["DST-PORT", "目标端口", "443"],
    ["SRC-PORT", "源端口", "50000"],
    ["IN-PORT", "入站端口", "7890"],
    ["IN-TYPE", "入站类型", "HTTP/SOCKS"],
    ["IN-USER", "入站用户", "alice/bob"],
    ["IN-NAME", "入站名称", "my-in"],
    ["REMATCH-NAME", "重新匹配名称", "my-rematch"],
    ["PROCESS-PATH", "进程路径", "/usr/bin/curl"],
    ["PROCESS-PATH-WILDCARD", "进程路径通配符", "/opt/*/app"],
    ["PROCESS-PATH-REGEX", "进程路径正则表达式", "^/opt/.*/app$"],
    ["PROCESS-NAME", "进程名称", "Telegram.exe"],
    ["PROCESS-NAME-WILDCARD", "进程名称通配符", "*chrome*"],
    ["PROCESS-NAME-REGEX", "进程名称正则表达式", "(?i)^telegram.*"],
    ["UID", "用户ID", "1000"],
    ["NETWORK", "网络协议", "tcp"],
    ["DSCP", "差分服务代码点", "46"],
    ["RULE-SET", "引用已有规则集", "OCZH-Telegram"],
    ["AND", "同时满足", "((NETWORK,TCP),(DST-PORT,443))"],
    ["OR", "满足任一", "((NETWORK,UDP),(DST-PORT,443))"],
    ["NOT", "条件取反", "((NETWORK,UDP))"],
    ["SUB-RULE", "调用子规则", "(SRC-IP-CIDR,192.0.2.0/24)"],
    ["MATCH", "兜底规则", "无条件"]];
  // Authenticated, same-origin, read-only endpoint. Never send editor data.
  async function liveNames(signal){
    const fail=message=>{const e=new Error(message);e.groupError=true;throw e;};
    const response=await fetch("/cgi-bin/oczh-groups",{method:"GET",mode:"same-origin",
      cache:"no-store",redirect:"error",credentials:"same-origin",signal});
    if(!response.ok) fail(({401:"面板会话已过期，请重新登录",403:"面板拒绝访问，请检查登录状态",
      404:"未找到策略组接口，请检查安装状态",502:"容器访问内核失败，请检查内核、端口和控制密钥",
      503:"面板接口不兼容或未启用",500:"面板未能执行策略组接口"})[response.status]||"HTTP "+response.status);
    let data;
    try{ data=await response.json(); }catch{fail("响应不是 JSON，请检查登录状态或接口版本");}
    if(data?.auth===false)fail("面板会话已过期，请重新登录");
    if(!Array.isArray(data?.proxies))fail("内核未返回策略组列表");
    return data.proxies.map(g=>g?.name);
  }
  const targetIP=t=>["IP-CIDR","IP-CIDR6","IP-SUFFIX","IP-ASN","GEOIP"].includes(t);
  function simple(v){
    v=v.trim().replace(/^-\s+/,"").replace(/\s+#.*$/,"").trim();
    if(v.startsWith("'")&&v.endsWith("'")) return v.slice(1,-1).replace(/''/g,"'");
    if(v.startsWith('"')) return JSON.parse(v);
    return v;
  }
  function parseRule(line) {
    const fail=m=>{throw Error(m);};
    const raw=simple(line);
    if(typeof raw!=="string"||/[\x00-\x1f\u0085\u2028\u2029]/.test(raw)) fail("请使用单行规则。");
    const a=raw.split(",").map(v=>v.trim()),t=a.shift().toUpperCase();
    if(!types.some(v=>v[0]===t)) fail("未知规则类型，请使用官方关键字。");
    const opts=[];
    while(a.length>2&&["src","no-resolve"].includes(a[a.length-1])) opts.unshift(a.pop());
    if(opts.length&&(!targetIP(t)||new Set(opts).size!==opts.length)) fail("附加参数重复或不适用于该类型。");
    const dest=a.pop(),x=a.join(",");
    if(!dest||/[:#]\s|^#/.test(dest)) fail("缺少有效的策略或子规则名称。");
    if(t==="MATCH" ? a.length!==0 : !x) fail("请检查匹配内容和策略。");
    if(["AND","OR","NOT","SUB-RULE"].includes(t)){
      let depth=0,count=0;
      for(const c of x){if(c==="("){if(depth===1)count++;depth++;}
        if(c===")"&&--depth<0)fail("括号不匹配。");}
      if(depth||!x.startsWith("(")||!x.endsWith(")")||!x.includes(",")||
        (t!=="SUB-RULE"&&(!x.startsWith("((")||!x.endsWith("))")||(t==="NOT"?count!==1:count<2))))fail("请检查括号和条件数量。");
    }else if(a.length>1&&!t.endsWith("-REGEX")) fail("字段过多，请检查逗号或附加参数。");
    if(t==="NETWORK"&&!/^(udp|tcp)$/i.test(x)) fail("网络协议仅支持 tcp 或 udp。");
    if(t==="DSCP"&&(!/^\d+$/.test(x)||+x>63)) fail("DSCP 取值为 0–63。");
    if(t.endsWith("-PORT")&&!x.split("/").every(v=>{const p=v.split("-");return p.length<=2&&p.every(n=>/^\d+$/.test(n)&&+n<=65535)&&(p.length===1||+p[0]<=+p[1]);}))fail("端口示例 443 或 80/8000-8080。");
    if(t.endsWith("IP-ASN")&&(!/^\d+$/.test(x)||+x>4294967295))fail("请填写数字 ASN。");
    if(["DOMAIN","DOMAIN-SUFFIX"].includes(t)&&/[\s/:*?]/.test(x))fail("请填写纯域名。");
    if(/IP-(CIDR6?|SUFFIX)$/.test(t)){
      const [addr,n,...rest]=x.split("/");
      if(rest.length||!/^\d+$/.test(n)|| (addr.includes(":") ? !/^[a-f0-9:.]+$/i.test(addr)||+n>128 : +n>32||addr.split(".").length!==4||!addr.split(".").every(z=>/^\d+$/.test(z)&&+z<=255)))fail("请检查 IP 地址与前缀长度。");
    }
    const value=[t,...a,dest,...opts].join(",");
    return {value,t,key:JSON.stringify([t==="IP-CIDR6"?"IP-CIDR":t,x,opts.slice().sort()])};
  }
  function insertBatch(lines,r,pos,indent,entry,replace){
    const stop=m=>{throw Error(m);}, seen=new Set(), additions=[];
    let last=r,match=-1,tail="";
    for(let i=r+1;i<lines.length;i++){
      const l=lines[i];
      if(/^ *(#|$)/.test(l))continue;
      if(/^[^\s-]/.test(l))break;
      if(!l.startsWith(indent+"- "))stop("仅支持每行一条的规则列表。");
      last=i;
      if(/^ *- *['"]?MATCH\s*,/i.test(l)){
        if(match!==-1)stop("原配置存在多个 MATCH。");
        match=i;
      }
      try{seen.add(parseRule(l).key);}catch{}
    }

    if(match!==-1&&(match!==last||match<pos))stop("原 MATCH 不在可编辑列表末尾，请先检查。");
    const yaml=v=>indent+"- "+(/:\s|\s#|['"]$/.test(v)?"'"+v.replace(/'/g,"''")+"'":v);
    entry.split(/\r?\n/).forEach((l,i)=>{
      l=l.trim(); if(!l||l.startsWith("#")||l==="rules:")return;
      try{
        if(tail)stop("MATCH 必须是最后一条。");
        const v=parseRule(l);
        if(v.t==="MATCH"){
          if(match>=0&&!replace)stop("已有 MATCH。如需更改，请勾选替换兜底规则。");
          tail=yaml(v.value);return;
        }
        if(seen.has(v.key))stop("匹配条件重复，请检查原策略。");
        seen.add(v.key);additions.push(yaml(v.value));
      }catch(e){stop("第 "+(i+1)+" 行："+e.message);}
    });
    if(!tail&&!additions.length)stop("请先填写规则。");
    if(tail){
      if(match<0)lines.splice(Math.max(pos,last+1),0,tail);
      else lines[match]=tail+(lines[match].match(/\s+#.*$/)?.[0]||"");
    }
    lines.splice(pos,0,...additions);
    return lines.join("\n");
  }
  function insertionPoint(text) {
    const stop=s=>{throw Error(s);};
    const lines=text.split("\n");
    if(!/^proxy-groups:/m.test(text)||/^(?:---|\.\.\.)\s*$/m.test(text)) stop("请打开完整的单份配置文件。");
    function locate(k) {
      const ids=[];
      const key=new RegExp("^['\"]?"+k+"['\"]?\\s*:");
      lines.forEach((v,i)=>{if(key.test(v)) ids.push(i);});
      if(ids.length>1) stop(k+" 重复，请先检查配置。");
      return ids.length ? ids[0] : -1;
    }
    let r=locate("rules");
    if(r<0||!/^rules: *(?:#.*)?$/.test(lines[r])) stop("仅支持独立成行的 rules: 列表。");
    let pos=r+1;
    const begin="# BEGIN RB5009-PRIORITY-V1",end="# END RB5009-PRIORITY-V1";
    if(text.includes("RB5009-PRIORITY-V1")){
      if(lines[pos]!==begin||lines.indexOf(end)<=pos||lines.lastIndexOf(begin)!==pos||lines.lastIndexOf(end)!==lines.indexOf(end)) stop("原优先规则标记不完整，未修改。");
      pos=lines.indexOf(end)+1;
    }
    const next=lines.slice(r+1).find(v=>!/^ *(#|$)/.test(v));
    const indent=next && next.match(/^( *)- +/);
    if(!indent) stop("无法识别 rules 列表的缩进。");
    const boundary=lines.findIndex((v,i)=>i>r&&/^[^#\s-]/.test(v));
    if(boundary>=0&&pos>boundary)stop("优先规则标记超出 rules 范围。");
    const before=lines.slice(r+1,pos).filter(v=>/^ *- +/.test(v)).length;
    return {lines,r,pos,pad:indent[1],before,protectedBlock:pos>r+1};
  }
  function addRule(text,entry,replace=false) {
    const {lines,r,pos,pad}=insertionPoint(text);
    return insertBatch(lines,r,pos,pad,entry,replace);
  }
  function ruleMenu(){
    const anchor=byId("validateBtn");
    const active=get('#filesList [data-sec="whole"].sel');
    const btn=byId("oczhAdd");
    if(!anchor||!active||!get('textarea#code')||(nativeLang&&tr.lang!=="zh")){
      if(btn) btn.remove();
      byId("oczhRules")?.remove();
      return;
    }
    if(btn) return;
    function make(tag,label,parent){
      const n=doc.createElement(tag);
      n.textContent=label;
      if(tag==="button") n.type="button";
      if(parent) parent.append(n);
      return n;
    }
    const launch=make("button","添加规则");
    launch.id="oczhAdd";launch.className="btn";anchor.before(launch);
    launch.onclick=()=>{
      if(byId("oczhRules"))return;
      const box=make("dialog","",doc.body);box.id="oczhRules";
      box.setAttribute("aria-label","添加自定义规则");
      box.onclose=()=>box.remove();
      box.onkeydown=e=>e.stopPropagation();
      make("h3","添加自定义规则",box);
      function select(title,options){
        const sel=make("select","",make("label",title,box));
        for(const [key,label] of Object.entries(options)) make("option",label,sel).value=key;
        return sel;
      }
      const form=make("div","",box);
      const kind=select("匹配类型",Object.fromEntries(types.map(([k,l])=>[k,k+" · "+l])));
      form.append(kind.parentElement);
      const row=make("label","匹配内容",form),input=make("input","",row);
      const groupArea=make("div","",box);
      const bar=make("div","",groupArea);bar.className="oczhBar";
      const caption=make("label","分流策略",bar);caption.htmlFor="oczhPolicy";
      const reload=make("button","刷新策略组",bar);
      const policy=make("select","",groupArea);policy.id="oczhPolicy";
      const manual=make("input","",groupArea);manual.placeholder="输入已有策略组名称";manual.hidden=true;
      manual.setAttribute("aria-label","手动输入策略组");
      const state=make("small","",groupArea);state.setAttribute("aria-live","polite");
      const child=make("input","",make("label","子规则名称",box));child.placeholder="已有子规则名称";
      let request;
      box.addEventListener("close",()=>request?.abort());
      policy.onchange=()=>{manual.hidden=policy.selectedOptions[0]?.dataset.manual!=="yes";};
      async function update(){
        const old=policy.value;
        request?.abort();
        const task=request=new AbortController();
        const timeout=setTimeout(()=>task.abort(),12000);
        policy.replaceChildren();policy.disabled=reload.disabled=true;manual.hidden=true;
        state.textContent="正在查询运行中的策略组…";
        let names=[],error="",blanks=0;
        try{
          const raw=await liveNames(task.signal);
          blanks=raw.filter(n=>typeof n==="string"&&!n.trim()).length;
          names=[...new Set(raw.filter(n=>typeof n==="string"&&n.trim()&&!["DIRECT","REJECT"].includes(n)))];
        }catch(e){
          error=task.signal.aborted?"面板查询超过 12 秒":e.groupError?e.message:"无法连接面板接口，请检查当前页面和登录状态";
        }finally{clearTimeout(timeout);}
        if(request!==task||!box.isConnected||!box.open||ok.disabled)return;
        const blank=make("option","请选择分流策略",policy);blank.value="";blank.disabled=true;
        const options=(label,items)=>{
          const group=make("optgroup","",policy);group.label=label;
          for(const n of items)make("option",n,group).value=n;
        };
        if(names.length) options("运行中的策略组",names);
        options("内置策略",["DIRECT","REJECT"]);
        const other=make("option","手动输入组名…",policy);other.value="";other.dataset.manual="yes";
        policy.value=old&&[...names,"DIRECT","REJECT"].includes(old)?old:!old&&names.includes("PROXY")?"PROXY":"";
        policy.disabled=reload.disabled=false;policy.onchange();
        state.textContent=error?"读取失败 · "+error+"。可重试或手动输入。":"已读取 "+names.length+" 个运行中策略组 · "+new Date().toLocaleTimeString("zh-CN");
        if(blanks)state.textContent+=" · 已跳过 "+blanks+" 个纯空白名称";
      }
      reload.onclick=update;
      const fields=make("div","",box);
      function check(text,parent){
        const l=make("label","",parent),b=make("input","",l);b.type="checkbox";l.append(text);return b;
      }
      const flags=make("div","",fields);
      const nr=check("no-resolve · 不主动解析",flags),src=check("src · 匹配源地址",flags);

      const append=make("button","生成并追加到下方",fields);
      const area=make("textarea","",make("label","自定义规则 · 每行一条，按输入顺序匹配",fields));
      area.placeholder="DOMAIN-SUFFIX,example.com,PROXY\n- IP-CIDR,192.0.2.0/24,DIRECT,no-resolve";
      area.rows=5;area.id="oczhText";area.spellcheck=false;
      const replace=check("允许替换已有 MATCH（仅本次）",fields);
      const layout=make("div","",box);layout.className="oczhLayout";
      const left=make("section","",layout);
      left.append(form,groupArea,child.parentElement,fields);
      const desc=make("p","",left);desc.className="oczhNote";
      const side=make("aside","",layout);
      side.className="oczhGuide";
      const top=make("div","",side);top.className="oczhHeading";
      make("strong","插入位置",top);
      make("span","按编辑器草稿计算",top);
      const place=make("b","",side);place.id="oczhPlace";
      const hint=make("p","",side);
      let block=false,position,pointError="";
      try{
        position=insertionPoint(byId("code").value);
        block=position.protectedBlock;
      }catch(e){pointError=e.message;}
      function describe(){
        const batch=area.value.split(/\r?\n/).map(l=>l.trim()).filter(l=>l&&!l.startsWith("#")&&l!=="rules:");
        const tail=batch.filter(l=>/^(?:-\s*)?['"]?MATCH\s*,/i.test(l)).length;
        const count=batch.length?batch.length-tail:kind.value==="MATCH"?0:1;
        if(pointError){place.textContent="无法定位插入位置";hint.textContent=pointError;return;}
        const start=position.before+1;
        place.textContent=count===0?"仅处理列表末尾的 MATCH":(count===1?"第 "+start+" 条":"第 "+start+" 至 "+(start+count-1)+" 条")+" · "+(block?"优先规则之后":"列表开头");
        hint.textContent=count===0?"不会将兜底规则插到普通规则之前。":(block?"保留前 "+position.before+" 条优先规则，新增规则放在结束标记之后。":"未检测到优先规则标记，新增规则紧接 rules:，排在所有旧规则之前。")+(tail?"MATCH 单独放在末尾。":"");
      }
      area.addEventListener("input",describe);
      make("strong","插入后示例",side);
      const example=make("div","",side);example.className="oczhOrder";
      function step(tag,rule,fresh=false){
        const line=make("div","",example);
        if(fresh)line.className="oczhNew";
        make("span",tag,line);make("code",rule,line);
      }
      if(block)step("原优先","DOMAIN,router.lan,DIRECT");
      step("新增 1","DOMAIN,api.example.com,PROXY",true);
      step("新增 2","DOMAIN-SUFFIX,example.com,DIRECT",true);
      step("原规则","GEOIP,CN,DIRECT");
      step("兜底","MATCH,PROXY");
      make("p","从上往下匹配。示例中 api.example.com 先命中第 1 条新增规则，走代理；www.example.com 命中第 2 条，走直连。",side);
      make("strong","顺序与生效",side);
      const tips=make("ul","",side);
      make("li","同一批按输入顺序插入。再次添加时，新一批排在上一批前面。",tips);
      make("li","MATCH 只放在末尾。已有兜底时，需勾选替换并填写新 MATCH。",tips);
      make("li","加入编辑器仅修改草稿。配置校验通过后，点击「应用配置」，内核加载成功后生效。",tips);
      const foot=make("div","",box);foot.className="oczhFoot";
      const msg=make("p","尚未修改运行中的配置",foot);msg.setAttribute("role","status");
      const cancel=make("button","取消",foot), ok=make("button","加入编辑器",foot);
      cancel.onclick=()=>box.close();
      let sub=false;
      function refresh(){
        const t=kind.value;
        row.hidden=t==="MATCH";input.placeholder=types.find(a=>a[0]===t)[2];
        flags.hidden=!targetIP(t);src.checked=nr.checked=false;
        sub=t==="SUB-RULE";groupArea.hidden=sub;child.parentElement.hidden=!sub;
        const tip=t==="DSCP"?"仅适用于 TProxy UDP 入站。":t==="UID"||t.startsWith("PROCESS-")?"路由器通常无法识别局域网终端的进程或 UID。":t==="RULE-SET"?"填写已定义的规则集名称。":t==="MATCH"?"兜底规则只放在列表末尾。":"示例 "+input.placeholder;
        desc.textContent=tip+(tip.endsWith("。")?" ":"。")+"文本框不为空时，仅提交框内规则。示例不会自动写入。";
        describe();msg.textContent="尚未修改运行中的配置";
      }
      kind.onchange=()=>{input.value="";refresh();};refresh();
      function generate(){
        const t=kind.value,x=input.value.trim(),d=(sub?child.value:manual.hidden?policy.value:manual.value).trim();
        if(!d||d.includes(","))throw Error("请填写策略或子规则名称。");
        if(t!=="MATCH"&&!x)throw Error("请填写匹配内容，或直接在下方粘贴完整规则。");
        const line=[t,...(t==="MATCH"?[]:[x]),d,...(nr.checked?["no-resolve"]:[]),...(src.checked?["src"]:[])].join(",");
        return parseRule(line).value;
      }
      append.onclick=()=>{
        try{
          const line=generate();
          area.value=(area.value.trimEnd()?area.value.trimEnd()+"\n":"")+line;
          area.scrollTop=area.scrollHeight;input.value="";describe();msg.textContent="尚未修改运行中的配置";
        }catch(e){msg.textContent=e.message;}
      };
      ok.onclick=()=>{
        const code=byId("code");
        if(!code||code.readOnly||code.disabled||!active.isConnected||!active.classList.contains("sel")){msg.textContent="请重新打开配置文件。";return;}
        try{
          const entry=area.value.trim()?area.value:generate();
          const draft=addRule(code.value,entry,replace.checked);
          code.setRangeText(draft,0,code.textLength,"start");
          code.dispatchEvent(new Event("input",{bubbles:true}));
          msg.textContent="已加入编辑器，尚未保存。请关闭此窗口，点击「配置校验」，通过后再点「应用配置」。";
          request?.abort();reload.hidden=true;ok.disabled=true;box.querySelectorAll("select,input,textarea").forEach(n=>n.disabled=true);append.hidden=true;
          cancel.textContent="关闭";
        }catch(e){msg.textContent=e.message;}
      };
      box.showModal();update();
    };
  }
