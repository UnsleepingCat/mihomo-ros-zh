// SPDX-License-Identifier: GPL-3.0-only
// Local illustrative snippets only. No forms, API requests or persistent state.
(() => {
  "use strict";
  const q = s => document.querySelector(s);
  const section = {
    whole:"mode: rule\nlog-level: info\nrules:\n  - MATCH,DIRECT",
    general:"mode: rule\nallow-lan: false\nlog-level: info",
    dns:"dns:\n  enable: true\n  enhanced-mode: fake-ip",
    sniffer:"sniffer:\n  enable: true\n  sniff:\n    TLS:\n      ports: [443]",
    tun:"tun:\n  enable: false\n  stack: mixed",
    hosts:'hosts:\n  "demo.example": 192.0.2.1', ntp:"ntp:\n  enable: false",
    proxies:"proxies: []",
    "proxy-groups":"proxy-groups:\n  - name: PROXY\n    type: select\n    proxies:\n      - DIRECT\n      - REJECT",
    "proxy-providers":"proxy-providers:\n  sample:\n    type: file\n    path: ./proxy-providers/sample.yaml",
    rules:"rules:\n  - DOMAIN-SUFFIX,example.org,DIRECT\n  - MATCH,PROXY",
    "rule-providers":"rule-providers:\n  sample:\n    type: file\n    behavior: domain\n    path: ./provider-rules/sample.yaml",
    "sub-rules":"sub-rules:\n  sample:\n    - MATCH,DIRECT",
    listeners:"listeners: []", profile:"profile:\n  store-selected: true\n  store-fake-ip: true",
    experimental:"experimental: {}", tunnels:"tunnels: []"
  };
  const views = {
    scripts:["scripts","示例脚本在内核启动前运行。","#!/bin/sh\nprintf '%s\\n' 'pre-start demo'"],
    "scripts-post":["scripts-post","示例脚本在内核启动后运行。","#!/bin/sh\nprintf '%s\\n' 'post-start demo'"],
    "proxy-providers":["proxy-providers","这里管理代理集文件。订阅来源在配置文件的「代理集配置」中设置。","proxies: []"],
    "provider-rules":["provider-rules","这里管理规则集文件。规则集来源在配置文件的「规则集」中设置。","payload:\n  - '+.example.org'"]
  };
  const tools = {
    hash:"为面板生成密码哈希。预览不提供密码输入。",
    awg:"将 WireGuard 或 AmneziaWG 的 .conf 转换成 YAML 节点。", toml:"将 TrustTunnel 的 .toml 转换成 YAML 节点。",
    openvpn:"将 OpenVPN 的 .ovpn 转换成 YAML 节点。", backup:"备份含明文密钥，请妥善保管。"
  };
  function updateHeading(){
    const row=q("#filesList .sel");
    if(!row)return;
    const title=row.dataset.file?q(".active .act-label"):row.querySelector(".file-name");
    if(q("#heading").textContent!==title.textContent)q("#heading").textContent=title.textContent;
  }
  new MutationObserver(updateHeading).observe(q("#filesList"),{childList:true,subtree:true,characterData:true});
  function show(view){
    const yaml=view==="yaml", utility=view==="tools";
    const data=yaml?section:utility?tools:views;
    const keys=yaml||utility?Object.keys(data):[view];
    const list=q("#filesList");
    list.replaceChildren();
    document.querySelectorAll("nav button").forEach(b=>{
      b.classList.toggle("active",b.dataset.view===view);
      b.setAttribute("aria-pressed",String(b.dataset.view===view));
    });
    q(".actions").style.display=yaml?"flex":"none";
    q(".editor").style.display=utility?"none":"block";
    const initial=yaml?"proxy-groups":keys[0];
    for(const key of keys){
      const li=document.createElement("li"), btn=document.createElement("button");
      li.dataset[yaml?"sec":utility?"tool":"file"]=key;
      btn.className="file-name";
      btn.textContent=yaml||utility?key:view.startsWith("scripts")?"sample.sh":"sample.yaml";
      li.append(btn);list.append(li);
      function select(){
        for(const row of list.children) {
          row.classList.toggle("sel",row===li);
          row.firstElementChild.setAttribute("aria-pressed",String(row===li));
        }
        q("#cfgPath").textContent=yaml?"config.yaml":utility?"实用工具":key+"/"+btn.textContent;
        q("#current").textContent=key;
        q("#secDocNote").textContent=yaml?"":utility?tools[key]:views[key][1];
        q("#hl").textContent=yaml?section[key]:utility?"":views[key][2];
        updateHeading();
      }
      btn.addEventListener("click",select);
      if(key===initial)select();
      else btn.setAttribute("aria-pressed","false");
    }
  }
  document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>show(b.dataset.view)));
  show("yaml");
  window.addEventListener("load",()=>{
    updateHeading();
    const box=q("#filesList"), el=box.querySelector(".sel");
    if(el && box.scrollWidth>box.clientWidth) box.scrollLeft=el.offsetLeft-box.offsetLeft-32;
  });
})();