// SPDX-License-Identifier: GPL-3.0-only
// mihomo-ros-zh · read-only group lookup on dialog open or refresh, local rule editing on user action only.
;(() => {
  "use strict";
  const doc = document, root = doc.documentElement;
  if (!root || root.hasAttribute("data-ros-zh")) return;
  root.setAttribute("data-ros-zh", "1.0.0");
  const tr = window.i18n;
  const nativeLang = tr && typeof tr.onChange === "function" && typeof tr.lang === "string";
  const byId = id => doc.getElementById(id);
  const {sections, pages, tools, buttons, messages} = {"sections":{"whole":["配置文件","这里显示整个 config.yaml。左侧各项对应同一文件中的不同配置段。"],"general":["常规设置","设置端口、运行模式、日志等级和内核控制接口（external-controller）。"],"dns":["DNS 设置","设置 DNS 监听端口、自定义上游 DNS 服务器、解析策略及 Fake-IP 过滤规则。"],"sniffer":["域名嗅探","从 HTTP、TLS 或 QUIC 流量中识别目标域名，供分流规则匹配。"],"tun":["TUN 模式","通过 TUN 虚拟网卡接管流量，可设置路由、网卡和协议栈。"],"hosts":["Hosts 配置","将指定域名映射到 IP 地址或其他域名。"],"ntp":["NTP 时间同步","设置内核使用的 NTP 时间服务器和校时间隔。"],"proxies":["服务器节点配置","在 proxies 中直接定义单个节点的地址、协议和认证参数。"],"proxy-groups":["策略组配置","将节点、代理集或其他策略组组合起来，按需手动选择、自动测速或故障转移。"],"proxy-providers":["代理集配置","在 proxy-providers 中设置节点订阅或本地文件来源、更新间隔及健康检查。"],"rules":["规则设置","按从上到下的顺序匹配，命中后采用对应策略。兜底规则 MATCH 通常放在最后。"],"rule-providers":["规则集","在 rule-providers 中定义规则集来源、格式和更新间隔，使用 RULE-SET 引用。"],"sub-rules":["子规则","为特定流量定义独立的规则列表，在主规则中使用 SUB-RULE 调用。"],"listeners":["入站监听","按协议配置独立的入站地址、端口、身份验证及转发策略。"],"profile":["本地缓存","控制是否在 cache.db 中保存策略组选择和 Fake-IP 映射，供下次启动时使用。"],"experimental":["实验性功能","调整内核的实验性选项，修改前请确认当前内核版本支持。"],"tunnels":["隧道转发","将本地端口收到的 TCP 或 UDP 流量转发到指定地址和端口。"]},"pages":{"yaml":["配置管理","按配置段编辑 config.yaml","各配置段均属于同一个文件"],"scripts":["启动前脚本","在 Mihomo 内核启动前运行","/etc/mihomo/scripts/ · 启动前执行，修改后重启容器生效"],"scripts-post":["启动后脚本","在 Mihomo 内核启动后运行","/etc/mihomo/scripts-post/ · 启动后执行，修改后重启容器生效"],"proxy-providers":["代理集文件","管理本地代理集文件","/etc/mihomo/proxy-providers/ · 存放代理集文件"],"provider-rules":["规则集文件","管理本地规则集文件","/etc/mihomo/provider-rules/ · 已编译的 .mrs 文件请直接上传"],"tools":["实用工具","密码哈希、配置转换、备份与还原",""]},"tools":{"hash":"密码哈希","awg":"WireGuard 转换","toml":"TrustTunnel 转换","openvpn":"OpenVPN 转换","backup":"备份与还原"},"buttons":{"secDocLink":["官方文档","查看当前配置的 Mihomo 文档"],"mihomoUi":["控制面板","打开 Mihomo 的外部控制面板"],"newBtn":["","新建文件"],"dlBtn":["","下载当前文件"],"upBtn":["","上传文件。文本会在编辑器中打开，.mrs 文件直接上传"],"reloadBtn":["重置","从磁盘重新读取配置，放弃未保存的修改"],"validateBtn":["配置校验","运行 mihomo -t，仅检查配置，不保存（Ctrl+Enter）"],"applyBtn":["应用配置","检查并保存配置，热重载内核，保留端口和 TUN（Ctrl+S）"],"applyMenuBtn":["","更多应用方式"],"scrReloadBtn":["重置","从磁盘重新读取脚本"],"scrCheckBtn":["检查语法","使用 sh -n 检查脚本语法"],"scrToggleBtn":["启用 / 停用","切换脚本的启用状态"],"scrDeleteBtn":["删除","删除脚本"],"scrSaveBtn":["保存","保存脚本"],"prvReloadBtn":["重置","从磁盘重新读取文件"],"prvCheckBtn":["文件校验","检查文件格式和内容"],"prvDeleteBtn":["删除","删除文件"],"prvSaveBtn":["保存","保存文件"],"consoleToggle":["","展开或收起输出信息"],"resPathCopy":["复制","复制配置中使用的路径"],"hashGen":["生成哈希","根据输入的密码生成哈希值"],"tarExport":["下载 TAR 备份"],"tarImport":["从 TAR 还原"],"jsonExport":["下载 JSON 备份"],"jsonImport":["从 JSON 还原"],"dlgCancel":["取消"]},"messages":{"Разделы панели":"面板导航","Разделы":"配置文件编辑","Конфиг":"配置管理","Pre-скрипты":"启动前脚本","Post-скрипты":"启动后脚本","proxy-providers":"代理集文件","provider-rules":"规则集文件","Инструменты":"实用工具","Документация":"官方文档","Дашборд mihomo":"控制面板","Свернуть":"收起","Развернуть":"展开","Войти":"登录","выйти":"退出登录","Выйти из панели":"退出登录","Вход":"登录","Логин":"用户名","Логин:":"用户名","login:":"用户名","password:":"密码","Пароль:":"密码","Пароль":"密码","Вход выполнен":"登录成功","Неверный логин или пароль":"用户名或密码错误","Неверный логин или пароль.":"用户名或密码错误","нет связи с панелью":"无法连接配置面板","нужен вход":"请先登录","ядро запущено":"运行中","ядро недоступно":"内核不可用","проверка…":"检查中…","нет связи":"连接失败","пусто":"未设置","выкл":"已停用","пусто · создай файл":"暂无文件，请新建文件","Есть несохранённые изменения":"有未保存的修改","Вывод":"输出信息","Свернуть вывод":"收起输出信息","Сбросить":"重置","Применить":"应用配置","Проверить":"配置校验","Применить полностью":"完整重载","Полностью применить":"完整重载","Полностью применить?":"确认完整重载配置？","Пересоздаёт порты, листенеры и TUN и разрывает текущие соединения.":"将重新创建监听端口、监听器和 TUN 接口，当前连接会断开。","порты, листенеры, TUN":"重建端口、监听器和 TUN","мягко · Ctrl+S":"热重载 · Ctrl+S","Перечитать":"重新读取","Перечитать с диска?":"从磁盘重新读取文件？","Сбросить правки?":"放弃本次修改？","Конфиг будет перечитан с диска, несохранённые изменения пропадут.":"将从磁盘重新读取配置文件，未保存的修改会丢失。","Несохранённые изменения пропадут.":"未保存的修改会丢失。","Изменения не сохранены":"修改尚未保存","Открыть другой файл и потерять правки?":"要放弃未保存的修改并打开其他文件吗？","Заменить содержимое редактора файлом с диска?":"要用磁盘上的文件替换编辑器中的内容吗？","Отмена":"取消","OK":"确定","Создать":"新建","Заменить":"替换","Восстановить":"还原","Открыть":"打开","Сохранить":"保存","Удалить":"删除","Копировать":"复制","Скачать":"下载","Загрузить":"上传","Вкл/выкл":"启用 / 停用","Создать файл":"新建文件","Новый файл":"新建文件","Имя файла":"文件名","Только латиница, цифры, точка, дефис и подчёркивание":"文件名仅允许英文字母、数字、英文句点、连字符和下划线","Файл":"文件","Скрипт":"脚本","файл не выбран":"未选择文件","Выбери файл":"请选择文件","Выбери скрипт":"请选择脚本","Выбери или создай файл":"请选择或新建文件","Сначала создай или выбери файл":"请先新建或选择文件","Сначала выбери файл":"请先选择文件","Включён ✓":"已启用 ✓","Выключен":"已停用","Файл будет удалён с диска контейнера.":"该文件将从容器磁盘中删除。","Удалён":"已删除","Файл удалён.":"文件已删除。","Так не получится":"无法创建该文件",".mrs нужно загрузить файлом":"请上传已编译的 .mrs 文件","Тут нечего скачивать":"没有可下载的内容","Не скачалось":"下载失败","Тут нечего загружать":"没有可上传的内容","Файл загружен":"文件已载入","Загружено в редактор":"已载入编辑器","Недопустимое имя или расширение для этого раздела":"当前目录不支持该文件名或扩展名","Записать":"写入","Записан":"已写入","Записан ✓":"已写入 ✓","Не записан":"未写入","Не удалось прочитать файл":"文件读取失败","Сохранено":"已保存","Сохранено ✓":"已保存 ✓","Не сохранено ✗":"保存失败 ✗","Ошибка проверки":"校验失败","Не прошло ✗":"校验失败 ✗","Запускаю sh -n …":"正在检查脚本语法（sh -n）…","Проверяю через mihomo …":"正在使用 Mihomo 校验文件…","Скопировано":"已复制","Путь скопирован":"路径已复制","Путь для конфига:":"配置文件引用路径","размер неизвестен":"大小未知","Двоичный файл":"二进制文件","Ошибка":"错误","ошибка":"错误","Готово ✓":"已完成 ✓","Загрузка…":"加载中…","Хеш пароля":"密码哈希","Хеш пароля панели":"面板密码哈希","Сгенерировать хеш":"生成哈希","Хеш готов ✓":"已生成哈希 ✓","Введите пароль":"请输入密码","Конвертировать":"转换","Вставьте конфиг":"请粘贴配置内容","не распознано":"无法识别","Бэкап / восстановление":"备份与还原","Бэкап и восстановление":"备份与还原","Журнал":"日志","Скачать .tar":"下载 TAR 备份","Скачать .json":"下载 JSON 备份","Восстановить из .tar":"从 TAR 还原","Восстановить из .json":"从 JSON 还原","Восстановить файлы из архива?":"确认从备份文件还原？","Файлы с такими же именами будут перезаписаны.":"同名文件将被覆盖。","Собираю архив…":"正在打包…","Собираю бандл…":"正在生成备份…","Бандл скачан ✓":"备份已下载 ✓","Архив скачан ✓":"备份已下载 ✓","Не удалось собрать архив":"备份失败！","Не удалось собрать бандл":"备份失败！","Это не JSON.":"文件内容不符合 JSON 格式。","Не JSON":"无效的 JSON","Не тот формат":"格式错误","Импорт завершён":"导入完成","Импорт не удался":"导入失败","Распаковываю…":"正在解压…","готово":"完成","Конфиг загружен. Слева — разделы одного файла.":"配置文件已加载。可在左侧选择配置段。","Проверка…":"校验中…","Запускаю mihomo -t (весь конфиг) …":"正在运行 mihomo -t 校验完整配置文件…","Проверка пройдена":"配置校验通过","Проверка пройдена ✓":"配置校验通过 ✓","Конфиг валиден ✓":"配置校验通过 ✓","Ошибка валидации":"配置校验失败","Конфиг невалиден ✗":"配置校验失败 ✗","Применение…":"正在应用","Проверка и ПОЛНАЯ перезагрузка (порты/листенеры/TUN)…":"正在校验配置并完整重载端口、监听器和 TUN…","Проверка и мягкое горячее обновление ядра…":"正在校验配置并热重载内核…","Ядро перезапускается":"内核正在重启","Перезапуск ядра…":"内核正在重启…","Ядро перезапускается…":"内核正在重启…","Применено":"已应用","Конфиг сохранён, выполнена полная перезагрузка ✓":"配置文件已保存并完整重载 ✓","Конфиг сохранён и мягко применён ✓":"配置文件已保存并热重载 ✓","Конфиг применён ✓":"配置已应用 ✓","Сохранён, но перезагрузка не удалась":"配置文件已保存，重载失败","Отредактируй и нажми «Сохранить».":"编辑完成后，请点击“保存”。","Данные перечитаны. Выбери файл слева.":"已重新读取，请在左侧选择文件。","YAML-конфиг — выбери раздел слева или редактируй весь файл.":"可在左侧选择配置段，或直接编辑完整配置文件。","Выбери файл слева или создай новый.":"请在左侧选择文件或新建文件。","配置":"配置管理","前置脚本":"启动前脚本","后置脚本":"启动后脚本","工具":"实用工具","文档":"官方文档","退出":"退出登录","mihomo 仪表盘":"控制面板","内核运行中":"运行中","分区":"配置文件编辑","空":"未设置","停用":"已停用","应用":"应用配置","完全应用":"完整重载","完全应用？":"确认完整重载配置？","软应用 · Ctrl+S":"热重载 · Ctrl+S","端口、监听、TUN":"重建端口、监听器和 TUN","校验":"配置校验","校验通过":"配置校验通过","配置有效 ✓":"配置校验通过 ✓","校验错误":"配置校验失败","配置无效 ✗":"配置校验失败 ✗","恢复":"还原","备份 / 恢复":"备份与还原","备份与恢复":"备份与还原","退出面板":"退出登录","Язык":"语言","Свернуть панель":"收起侧栏","Развернуть панель":"展开侧栏","Удалить файл":"删除文件","Сохранить файл":"保存文件","Включить":"启用","Выключить":"停用","Показать":"显示","Скрыть":"隐藏","Неправильный логин или пароль":"用户名或密码错误","Неверные логин или пароль":"用户名或密码错误","Неверное имя пользователя или пароль":"用户名或密码错误","Нет связи с панелью":"无法连接面板","Проверить синтаксис":"检查语法","Настройки":"设置","哈希已生成 ✓":"已生成哈希 ✓","包已下载 ✓":"备份已下载 ✓","归档已下载 ✓":"备份已下载 ✓","从归档恢复文件？":"确认从备份文件还原？","配置已保存，已完成完全重载 ✓":"配置文件已保存并完整重载 ✓","配置已保存并软应用 ✓":"配置文件已保存并热重载 ✓","校验并对内核进行软热重载…":"正在校验配置并热重载内核…"}};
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
