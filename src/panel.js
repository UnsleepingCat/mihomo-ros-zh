// SPDX-License-Identifier: GPL-3.0-only
// mihomo-ros-zh · read-only group lookup on dialog open or refresh, local rule editing on user action only.
;(() => {
  "use strict";
  const doc = document, root = doc.documentElement;
  if (!root || root.hasAttribute("data-ros-zh")) return;
  root.setAttribute("data-ros-zh", "__VERSION__");
  const tr = window.i18n;
  const nativeLang = tr && typeof tr.onChange === "function" && typeof tr.lang === "string";
  const byId = id => doc.getElementById(id);
  const {sections, pages, tools, buttons, messages} = /*__LOCALE__*/ {};
  const labels = new Map(Object.entries(messages));
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k) ? o[k] : null;
  const get=(sel,area=doc)=>area.querySelector(sel);
  const each=(sel,cb,area=doc)=>area.querySelectorAll(sel).forEach(cb);
  // Only retain display strings while the user has Chinese selected.
  // The upstream language switch runs its own handlers first.
  const undo = new Map();
  function note(el, key, old, next) {
    if (!nativeLang) return;
    let records = undo.get(el);
    if (!records) { records = new Map(); undo.set(el, records); }
    const prior = records.get(key);
    records.set(key, {old:prior && prior.next === old ? prior.old : old, next});
  }
  function restore() {
    for (const [el, records] of undo) {
      if (!el.isConnected) continue;
      for (const [key,{old,next}] of records) {
        if (key === "#text") {
          if (el.textContent === next) el.textContent = old;
        } else if (el.getAttribute(key) === next) {
          if (old === null) el.removeAttribute(key);
          else el.setAttribute(key,old);
        }
      }
    }
    undo.clear();
  }
  function write(el,s) {
    if(!el || typeof s!=="string" || el.textContent===s) return;
    if(el.nodeType===1 && el.querySelector("textarea,input,button,a,svg,[contenteditable]")) return;
    note(el,"#text",el.textContent,s);
    el.textContent=s;
  }
  function attr(el,k,s) {
    if(el && s && el.getAttribute(k)!==s) {
      note(el,k,el.getAttribute(k),s);
      el.setAttribute(k,s);
    }
  }
  function tip(el,s,label) { attr(el,"title",s); attr(el,"aria-label",label||s); }
  function plain(el,s) {
    if(!el || !s) return;
    const node=Array.from(el.childNodes).find(n=>n.nodeType===3 && n.nodeValue.trim());
    if(node && node.nodeValue.trim()!==s) write(node,node.nodeValue.replace(/\S[\s\S]*\S|\S/,()=>s));
  }
  function translate(t) {
    const exact=labels.get(t);
    if(exact) return exact;
    if(!/[А-Яа-яЁё]/.test(t)) return t;
    const variants=[
      [/^Удалить (.+)\?$/, "确认删除“$1”？"],
      [/^Записать (.+)\?$/, "确认写入“$1”？"],
      [/^(.+) скачан$/, "已下载 $1"],
      [/^включён: (.+)$/, "已启用 $1"],
      [/^выключен: (.+)$/, "已停用 $1"],
      [/^подождите (\d+) с$/i,"请等待 $1 秒"],
      [/^Восстановить (\d+) файлов из бандла\?/,"要从备份中还原 $1 个文件吗？"],
      [/^Восстановлено: (\d+), пропущено: (\d+)\.?$/,"已还原 $1 个文件，跳过 $2 个文件。"],
      [/^Не удалось загрузить конфиг:\s*/,"配置文件加载失败，"],
      [/^Готово\. Размер архива:\s*(\d+) байт\.?/,"备份完成，备份文件大小为 $1 字节。"],
      [/^Готово\. Файлов в бандле:\s*(\d+)\.?/,"备份完成，共 $1 个文件。"],
      [/^Ошибка:\s*/,"错误："],
      [/^(.+) — редактирование недоступно, доступны скачивание, замена и удаление\.?$/,"$1 为二进制文件，仅支持下载、替换或删除。"],
      [/^(.+) в (.+)\/\. Файл с таким именем будет перезаписан\.$/,"即将把 $1 写入 $2/。同名文件将被覆盖。"],
      [/^(.+) подставлен в редактор, но НЕ сохранён\..+$/,"$1 已在编辑器中打开，尚未保存。请点击“保存”。"],
      [/^Содержимое подставлено в редактор, но НЕ сохранено\..+$/,"配置文件已在编辑器中打开，尚未保存。请先点击“配置校验”，确认后点击“应用配置”。"],
      [/^\.mrs — двоичный формат,.+$/,".mrs 是二进制规则集，无法手工编辑。请上传现有文件，或在规则集中指定 URL 和 format: mrs 并由内核下载。"]
    ];
    for (const [re,s] of variants) if (re.test(t)) return t.replace(re,s);
    return t;
  }
  // Programmatic textarea writes do not fire input or DOM mutation events.
  // Use the native accessor on this single output, never patch the prototype.
  const logs=new WeakMap();
  function backupLog() {
    const el=get("#toolBackup textarea#backupLog");
    if(!el) return;
    const enabled=()=>!nativeLang || tr.lang==="zh";
    if(logs.has(el)) { logs.get(el)(); return; }
    if(Object.prototype.hasOwnProperty.call(el,"value")) return;
    const field=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value");
    if(!field || !field.get || !field.set || !Object.isExtensible(el)) return;
    let source="", shown="";
    function render(raw) {
      source=raw;
      shown=enabled() ? raw.split("\n").map(line=>{
        const t=line.trim();
        if(!/^(?:Готово[. ]|Восстановлено:|Ошибка[: ]|Собираю |Распаковываю|Не удалось собрать |Бандл скачан|Архив скачан|Импорт |Не JSON|Это не JSON|Не тот формат|готово$)/.test(t)) return line;
        if(t.startsWith("Ошибка:")) {
          const detail=t.slice(7).trimStart();
          return line.replace(t,()=>"错误："+(labels.get(detail)||detail));
        }
        return line.replace(t,()=>translate(t));
      }).join("\n") : raw;
      if(field.get.call(el)!==shown) field.set.call(el,shown);
    }
    Object.defineProperty(el,"value",{
      configurable:true,
      get(){return field.get.call(this);},
      set(input){
        field.set.call(this,input);
        const next=field.get.call(this);
        render(shown && next.startsWith(shown+"\n") ? source+next.slice(shown.length) : next);
      }
    });
    let last=enabled();
    logs.set(el,()=>{
      if(last===enabled()) return;
      last=enabled();
      const current=field.get.call(el);
      render(current===shown ? source : current);
    });
    render(field.get.call(el));
  }
  function translateNode(el) {
    if(!el || el.closest(".editor,#code,#hl,#gutter,textarea,input,[contenteditable],[data-file] .file-name,#resPathText")) return;
    for(const n of el.childNodes) {
      if(n.nodeType!==3 || n.nodeValue.length>1024) continue;
      const t=n.nodeValue.trim(), changed=translate(t);
      if(t!==changed) write(n,n.nodeValue.replace(t,()=>changed));
    }
  }
  function nav() {
    attr(get("nav.act"),"aria-label","面板导航");
    each(".act-btn[data-view]",b=>{
      const p=own(pages,b.dataset.view);
      if(p) { write(get(".act-label",b),p[0]); tip(b,p[1],p[0]); }
    });
    const user=byId("logoutBtn");
    if(user) { write(get(".act-sub",user),"退出登录"); tip(user,"退出登录"); }
    const toggle=byId("actToggle");
    if(toggle){
      const label=toggle.getAttribute("aria-expanded")==="false" ? "展开":"收起";
      write(get(".act-label",toggle),label);
      tip(toggle,label+"侧栏");
    }
    const stat=byId("statusText");
    if(stat) {
      translateNode(stat);
      const status=byId("status");
      if(status && status.title) attr(status,"title",status.title.replace(/^(ядро запущено|ядро недоступно|нет связи|проверка…)/i,w=>translate(w)));
    }
    const a=get(".act-btn[data-view].active");
    const view=a ? a.dataset.view : get("#filesList [data-sec]") ? "yaml" : null;
    const p=own(pages,view);
    if(p) {
      write(byId("filesTitle"), view==="yaml" ? "配置文件编辑" : p[0]);
      write(byId("filesHint"),p[2]);
      write(byId("consoleHint"),view==="yaml"?"Ctrl+S 应用配置 · Ctrl+Enter 配置校验 · Ctrl+/ 注释 · Ctrl+] / Ctrl+[ 缩进":
        view==="tools"?"":"Ctrl+S 保存 · Ctrl+Enter 校验 · Ctrl+/ 注释 · Ctrl+] / Ctrl+[ 缩进");
    }
    each("#filesList [data-sec]",li=>{
      const s=own(sections,li.dataset.sec);
      if(!s) return;
      write(get(".file-name",li),s[0]);
      attr(li,"title",s[0]+" · "+(li.dataset.sec==="whole"?"config.yaml":li.dataset.sec));
      if(view==="yaml" && li.classList.contains("sel")) {
        write(byId("secDocNote"),s[1]);
        const path=byId("cfgPath");
        if(path && path.textContent.startsWith("config.yaml")) write(path,li.dataset.sec==="whole"?"config.yaml":"config.yaml › "+s[0]);
      }
    });
    each("#filesList [data-tool]",li=>write(get(".file-name",li),own(tools,li.dataset.tool)));
    each("#filesList .file-tag,#filesList .empty,#filesList .files-empty,#filesList li:not([data-file]):not([data-sec]):not([data-tool])",translateNode);
    const path=byId("cfgPath");
    if(view==="tools") write(path,"实用工具");
    else if(path && path.textContent==="файл не выбран") write(path,"未选择文件");
    if(view && view!=="yaml" && view!=="tools") {
      const n=byId("secDocNote");
      if(n && /документации mihomo|哪些文件|文件类型/.test(n.textContent)) write(n,"文件格式及配置示例请参阅 Mihomo 官方文档。");
    }
  }
  function controls() {
    const pathLabel=get("#resPath > span");
    if(pathLabel) plain(pathLabel,"配置文件引用路径 ");
    for (const [id,[title,hint]] of Object.entries(buttons)) {
      const el=byId(id);
      if(!el) continue;
      if(title) {
        const lab=get(".act-label",el);
        if(lab) write(lab,title);
        else if(!el.childElementCount) write(el,title);
        else plain(el,title);
      }
      tip(el,hint || title,title);
    }
    each("#consoleTitle,#toast,#dlgTitle,#dlgLabel,#dlgOk,#dlgErr,#loginMsg,.login-label,.login-host button,.tool-card h3,.tool-card button,.tool-card label,.infoline span:not(#secDocNote),[role=menuitem], [role=menuitem] span,.menu-item,.menu-item span,.pop-item,.pop-item span,.dropdown button,.dropdown span,#binSize",translateNode);
    for(const id of ["consoleBody","dlgText"]) {
      const el=byId(id);
      if(!el || el.childElementCount) continue;
      const t=el.textContent;
      if(t.length>1600 || !t.trim()) continue;
      if(id==="consoleBody" && t.includes("\n")) continue;
      write(el,t.split("\n").map(s=>translate(s)).join("\n"));
    }
    let warn=byId("authWarn");
    if(warn && !warn.childElementCount) {
      if(warn.textContent.startsWith("Вход выключен (WEB_AUTH=off)")) write(warn,"登录验证已关闭（WEB_AUTH=off）。能访问面板的用户均可修改配置及以 root 身份运行的脚本。");
      else if(warn.textContent.startsWith("Пароль панели по умолчанию (admin)")) write(warn,"当前仍在使用默认密码 admin。请在“实用工具 → 密码哈希”中生成哈希，写入 WEB_PASSWORD_HASH 环境变量，再重启容器。");
    }
  }
  function cards() {
    const info={
      toolHash:["面板密码哈希","输入新密码，生成供容器环境变量 WEB_PASSWORD_HASH 使用的 MD5-crypt 哈希值。",
        "WEB_USER 指定用户名，默认值为 admin。兼容旧变量 BASIC_AUTH_USER 和 BASIC_AUTH_HASH。"],
      toolAwg:["WireGuard 配置转换","粘贴 AmneziaWG 或 WireGuard 的 .conf 配置，转换为可添加至 proxies 的 WireGuard 节点。"],
      toolToml:["TrustTunnel 配置转换","粘贴 TrustTunnel 的 .toml 配置，转换为可添加至 proxies 的 TrustTunnel 节点。"],
      toolOpenvpn:["OpenVPN 配置转换","粘贴含内嵌 <ca>、<cert>、<key> 或 auth-user-pass 的 .ovpn 配置，转换为 OpenVPN 节点。"],
      toolBackup:["备份与还原","备份或还原 config.yaml、启动前后脚本、代理集文件和规则集文件。",
        "备份文件可能包含明文保存的内核密钥、节点密码和订阅地址，请妥善保管。","JSON 备份中的 .mrs 二进制文件使用 Base64 编码。"]
    };
    for(const [id,lines] of Object.entries(info)) {
      const card=byId(id); if(!card) continue;
      write(get("h3",card),lines[0]);
      each("p",(el,i)=>{if(lines[i+1] && !get("input,button,textarea,a",el)) write(el,lines[i+1]);},card);
    }
    const fields={hashPwd:"密码",hashOut:"密码哈希（填入 WEB_PASSWORD_HASH）",awgIn:"原始配置（.conf）",tomlIn:"原始配置（.toml）",ovpnIn:"原始配置（.ovpn）",backupLog:"日志"};
    each(".tool-card label",el=>{
      if(get("input,button,textarea",el)) return;
      const k=el.htmlFor,t=el.textContent.trim();
      const label=own(fields,k);
      if(label) write(el,label);
      else if(/^(awg|toml|ovpn)Out$/.test(k)) write(el,"YAML 节点配置（添加至 proxies）");
      else if(/^(tar-архив|tar 归档|TAR 归档)/i.test(t)) write(el,"TAR 备份（含 .mrs 二进制文件）");
      else if(/^(JSON-бандл|JSON 包)/.test(t)) write(el,"JSON 备份（可查看和编辑的文本文件）");
    });
    attr(byId("hashPwd"),"placeholder","请输入密码");
    for(const id of ["awgOut","tomlOut","ovpnOut"]) attr(byId(id),"placeholder","转换结果");
    attr(byId("backupLog"),"placeholder","操作结果会显示在这里");
    write(get("#binPane p:not(.bin-meta)"),"已编译的 .mrs 规则集无法在编辑器中打开。可以下载、替换或删除。");
    write(get("#binPane .bin-meta:not(#binSize)"),"将上方的文件路径填入 rule-providers 中对应的 path 字段。");
  }
  function login() {
    if(!byId("loginForm") && !get(".login")) return;
    write(get("title"),"mihomo-ros · 登录");
    write(get('label[for="loginUser"] .login-label'),"用户名");
    write(get('label[for="loginPass"] .login-label'),"密码");
    const hint=get(".login-hint"), span=get(".login-hint [data-i18n-html]");
    if(span || (hint && !get("button,.login-lang",hint))) write(span || hint,"按 Enter 登录，按 Tab 切换输入框");
  }
  const watch=new MutationObserver(changes=>{
    for(const m of changes) {
      const el=m.target.nodeType===1 ? m.target:m.target.parentElement;
      if(el && !el.closest(".editor,textarea,input,#code,#hl,#gutter,svg,script,style,[contenteditable]")) { schedule(); break; }
    }
  });
  let pending=false;
  function schedule(){
    if(!pending) { pending=true; requestAnimationFrame(draw); }
  }
  /*__RULES__*/
  function draw() {
    pending=false;
    watch.disconnect();
    backupLog();
    ruleMenu();
    if(nativeLang && tr.lang!=="zh") { restore(); return; }
    for(const el of undo.keys()) if(!el.isConnected) undo.delete(el);
    try {
      root.lang="zh-CN";
      if(get("nav.act")) { nav(); cards(); }
      controls(); login();
    } finally {
      watch.observe(doc.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["class","aria-expanded","title","hidden"]});
    }
  }
  if(nativeLang) tr.onChange(()=>{ watch.disconnect(); schedule(); });
  if(doc.body) draw(); else doc.addEventListener("DOMContentLoaded",draw,{once:true});
})();