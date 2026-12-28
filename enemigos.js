/* Tracker de enemigos comunes (solo GM). Se guarda en el navegador del GM, por sala:
   los jugadores no lo ven y no consume los 16 kB de la sala. */
const STATS = [["ini","Iniciativa"],["defCC","Defensa CC"],["defR","Defensa rango"],["defM","Defensa mental"]];
const METERS = [["salud","Salud","#e5604d"],["mental","Salud mental","#4a7bd0"]];
const FIELDS = ["cat","apps","ini","salud","saludC","mental","mentalC","defCC","defR","defM"];
const maxOf = v => v === "" || v == null ? 0 : Math.max(1, Math.floor(Number(v)) || 1);
const curOf = (x, k) => Math.min(maxOf(x[k]), Math.max(0, x[k + "C"] == null || x[k + "C"] === "" ? maxOf(x[k]) : Number(x[k + "C"]) || 0));
const SDK_URL = "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";   // la misma que usa index.html
const okAsset = a => a && /^https:\/\//.test(a.image?.url) && a.grid?.dpi > 0 && a.grid.offset ? { image:a.image, grid:a.grid } : null;
const splitName = n => { const m = String(n).trim().match(/^(.*?)\s*(\d+)?$/); return { base: m[1] || "Enemigo", num: m[2] ? Number(m[2]) : null }; };

export function createEnemies({ box, getOBR, getCombat, send, isGM, esc, msg, parseDelta, checkDicePlus, SRC, BASE_DICE, getSelfId }){
  let list = [], loadedKey = "", armed = "";
  const key = () => "donesowl-enemigos:" + (getOBR()?.room?.id || "local");
  const uid = () => "enemy-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const qid = x => x.tokenId || x.id;
  const inCombat = x => getCombat().list.some(e => e.id === qid(x));
  const leave = x => send({ type:"combat", op:"remove", id:qid(x) });
  const find = id => list.find(x => x.id === id);

  function load(){
    loadedKey = key();
    try { const d = JSON.parse(localStorage.getItem(loadedKey)); list = Array.isArray(d) ? d.filter(x => x && x.id) : []; }
    catch(e){ list = []; }
  }
  function save(){
    try { localStorage.setItem(loadedKey, JSON.stringify(list)); }
    catch(e){ msg("No se pudieron guardar los enemigos en este navegador."); }
  }
  /* Alta o actualización en la cola con el valor fijo de la tarjeta (sin tirada) */
  function toQueue(x){
    send({ type:"combat", op:"add", entry:{ id:qid(x), name:x.name.trim() || "Enemigo", val:Number(x.ini), owner:"" } });
  }
  function create(){
    const nums = list.map(x => splitName(x.name)).filter(p => p.base.toLowerCase() === "enemigo").map(p => p.num || 0);
    return { id:uid(), name:"Enemigo " + (Math.max(0, ...nums) + 1), cat:"", apps:"", ini:"", salud:"", mental:"", defCC:"", defR:"", defM:"" };
  }
  function duplicate(src){
    const { base } = splitName(src.name);
    const same = list.filter(x => splitName(x.name).base.toLowerCase() === base.toLowerCase());
    let max = Math.max(0, ...same.map(x => splitName(x.name).num || 0));
    if (splitName(src.name).num === null){              // el original pasa a ser el siguiente número
      src.name = `${base.slice(0, 36)} ${++max}`;
      if (inCombat(src)) toQueue(src);
      renameToken(src);
    }
    const copy = { ...src, tokenId:"", saludC:"", mentalC:"", id:uid(), name:`${base.slice(0, 36)} ${max + 1}` };
    let at = list.indexOf(src);
    list.forEach((x, i) => { if (same.includes(x)) at = Math.max(at, i); });
    list.splice(at + 1, 0, copy);
  }

  const label = x => x.name.trim() || "Enemigo";
  const setName = (it, name) => { it.name = name; if (it.text){ it.text.plainText = name; it.text.type = "PLAIN"; } };
  async function renameToken(x){
    const OBR = getOBR(); if (!OBR || !x.tokenId) return;
    try { await OBR.scene.items.updateItems([x.tokenId], d => d.forEach(it => setName(it, label(x)))); }
    catch(e){ msg("No se pudo renombrar el token. ¿Hay una escena abierta?"); }
  }
  /* Cambia el token vinculado; si estaba en la iniciativa, mueve la entrada */
  function setToken(x, id){
    const queued = inCombat(x);
    if (queued) leave(x);
    list.forEach(y => { if (y !== x && id && y.tokenId === id) y.tokenId = ""; });
    x.tokenId = id;
    if (queued && x.ini !== "") toQueue(x);
    save(); render();
  }
  async function pick(x){
    const [img] = await getOBR().assets.downloadImages(false, "", "CHARACTER");
    const asset = okAsset(img);
    if (asset){ x.asset = asset; save(); render(); }
  }
  async function deploy(x){
    const OBR = getOBR();
    if (!x.asset) return msg("Elige primero una imagen de tu biblioteca.");
    if (!(await OBR.scene.isReady())) return msg("Abre una escena antes de desplegar el token.");
    if (x.tokenId && (await OBR.scene.items.getItems([x.tokenId])).length) return msg("Ese enemigo ya tiene un token en el mapa.");
    const { buildImage } = await import(SDK_URL);
    const pos = await OBR.viewport.inverseTransformPoint({ x:(await OBR.viewport.getWidth()) / 2, y:(await OBR.viewport.getHeight()) / 2 });
    const step = await OBR.scene.grid.getDpi();
    const used = await OBR.scene.items.getItems(it => it.layer === "CHARACTER");
    while (used.some(it => Math.hypot(it.position.x - pos.x, it.position.y - pos.y) < step / 2)) pos.x += step;
    const item = buildImage(x.asset.image, x.asset.grid).layer("CHARACTER").position(pos).name(label(x)).plainText(label(x)).build();
    await OBR.scene.items.addItems([item]);
    setToken(x, item.id);
  }
  async function link(x){
    const OBR = getOBR(), sel = await OBR.player.getSelection();
    const [it] = sel?.length === 1 ? await OBR.scene.items.getItems(sel) : [];
    if (!it || it.type !== "IMAGE" || !["CHARACTER", "MOUNT", "PROP"].includes(it.layer)) return msg("Selecciona un solo token en el mapa y vuelve a pulsar Vincular.");
    x.asset = { image:it.image, grid:it.grid };
    setToken(x, it.id);
    await renameToken(x);
  }
  const tokenRow = x => `<div class="en-token">${x.asset ? `<img src="${esc(x.asset.image.url)}" alt="">` : ""}
<span>${x.tokenId ? "Token vinculado" : x.asset ? "Imagen elegida" : "Sin token"}</span>
<button data-e="pick">Elegir imagen</button><button data-e="deploy">Desplegar token</button>
<button data-e="link">Vincular seleccionado</button>${x.tokenId ? '<button data-e="unlink">Desvincular</button>' : ""}</div>`;
  /* ---------- Tiradas con Dice+ ---------- */
  const TKEY = "donesowl-enemigos:visible", pending = new Map(), results = new Map();
  let target = "everyone", listening = false;
  try { target = localStorage.getItem(TKEY) || target; } catch(e){}
  function showResult(id, text){
    results.set(id, text);
    const out = box.querySelector(`[data-id="${id}"] .en-result`); if (out) out.textContent = text;
  }
  function listen(){
    if (listening) return; listening = true;
    const on = (ch, fn) => getOBR().broadcast.onMessage(`${SRC}/${ch}`, ev => {
      const d = ev.data, id = d && pending.get(d.rollId); if (!id) return;
      pending.delete(d.rollId); fn(id, d);
    });
    on("roll-result", (id, d) => showResult(id, `Total ${d.result?.totalValue}: ${d.result?.rollSummary ?? ""}`));
    on("roll-error", (id, d) => showResult(id, "Dice+ no pudo hacer la tirada: " + d.error));
  }
  async function roll(x){
    const OBR = getOBR(); if (!OBR) return msg("Las tiradas solo funcionan dentro de Owlbear Rodeo.");
    const mod = String(x.mod ?? "").trim() ? parseDelta(x.mod, "+") : 0;
    if (mod === null) return msg("Modificador no válido. Ej.: 2, -1 o 3-1");
    if (!(await checkDicePlus())) return msg("No encuentro Dice+. Instálalo en la sala para poder tirar.");
    const total = mod, name = label(x).replace(/#/g, "");
    const rollId = "roll_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    listen(); pending.set(rollId, x.id); showResult(x.id, "Tirando…");
    OBR.broadcast.sendMessage("dice-plus/roll-request", {
      rollId, playerId:getSelfId(), playerName:await OBR.player.getName(), rollTarget:target,
      diceNotation:BASE_DICE + (total ? (total > 0 ? "+" : "") + total : "") + " #Tirada de " + name,
      showResults:true, timestamp:Date.now(), source:SRC
    }, { destination:"ALL" });
  }
  const rollRow = x => `<div class="en-roll"><input data-f="mod" value="${esc(x.mod ?? "")}" placeholder="Modificadores: +2 o -1" autocomplete="off" aria-label="Modificadores de tirada">
<button data-e="roll">Tirar</button><output class="en-result">${esc(results.get(x.id) || "")}</output></div>`;

  const meterInfo = (x, k) => {
    const max = maxOf(x[k]), cur = curOf(x, k);
    return { w:max ? cur / max * 100 : 0, val:max ? `${cur} / ${max}` : "Sin máximo" };
  };
  const meter = (x, [k, l, c]) => { const m = meterInfo(x, k); return `<div class="en-meter" data-m="${k}">
<div class="en-mtop"><b>${l}</b><span class="en-val">${m.val}</span></div>
<div class="en-bar"><i style="width:${m.w}%;background:${c}"></i></div>
<div class="en-row"><input class="en-amt" placeholder="-3 / +2" autocomplete="off" aria-label="${l}: sin signo resta, con + suma"><button data-e="apply">Aplicar</button>
<label>Máx <input type="number" min="1" data-f="${k}" value="${esc(x[k])}"></label></div></div>`; };
  function paint(el, x){
    const k = el.dataset.m, m = meterInfo(x, k);
    el.querySelector(".en-bar i").style.width = m.w + "%";
    el.querySelector(".en-val").textContent = m.val;
  }
  function apply(el, x){
    const inp = el.querySelector(".en-amt"), k = el.dataset.m;
    if (!inp.value.trim()) return;
    if (!maxOf(x[k])) return msg("Escribe primero el máximo.");
    const d = parseDelta(inp.value);
    if (d === null) return msg("Usa números con + o -. Sin signo, resta. Ej.: 3, +2, -4+1");
    x[k + "C"] = Math.min(maxOf(x[k]), Math.max(0, curOf(x, k) + d));
    inp.value = ""; save(); paint(el, x);
  }

  function exportar(items, nombre){
    if (!items.length) return msg("No hay enemigos para exportar.");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ tipo:"donesowl-enemigos", enemigos:items.map(({ tokenId, ...y }) => y) }, null, 2)], { type:"application/json" }));
    a.download = nombre.replace(/[\\/:*?"<>|]+/g, "_") + ".json";
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  /* Importar añade tarjetas; nunca reemplaza las que ya hay */
  async function importar(file){
    let data;
    try { data = file.size < 1e6 ? JSON.parse(await file.text()) : null; } catch(e){}
    const items = data?.tipo === "donesowl-enemigos" && Array.isArray(data.enemigos) ? data.enemigos.filter(y => y && typeof y.name === "string") : [];
    if (!items.length) return msg("Ese archivo no contiene enemigos exportados.");
    for (const y of items){
      const x = { id:uid(), name:y.name.slice(0, 40) };
      FIELDS.forEach(f => { x[f] = String(y[f] ?? "").slice(0, 600); });
      if (okAsset(y.asset)) x.asset = okAsset(y.asset);
      if (list.some(z => z.name === x.name)){
        const { base } = splitName(x.name);
        const nums = list.map(z => splitName(z.name)).filter(p => p.base === base).map(p => p.num || 0);
        x.name = `${base.slice(0, 36)} ${Math.max(0, ...nums) + 1}`;
      }
      list.push(x);
    }
    save(); render(); msg(`Importados: ${items.length}`);
  }
  const picker = document.createElement("input");
  picker.type = "file"; picker.accept = ".json,application/json";
  picker.onchange = () => { if (picker.files[0]) importar(picker.files[0]); picker.value = ""; };

  const card = x => {
    const on = inCombat(x);
    return `<article class="en${on ? " on" : ""}" data-id="${esc(x.id)}">
<div class="en-head"><label class="en-name">Nombre<input data-f="name" maxlength="40" value="${esc(x.name)}"></label>
<label class="en-cat">Categoría<input data-f="cat" maxlength="10" value="${esc(x.cat)}"></label></div>
<div class="en-body"><label class="en-apps">Aplicaciones<textarea data-f="apps" rows="6" maxlength="600">${esc(x.apps)}</textarea></label>
<div class="en-stats">${STATS.map(([k, l]) => `<label>${l}<input type="number" data-f="${k}" value="${esc(x[k])}"></label>`).join("")}</div></div>
${METERS.map(m => meter(x, m)).join("")}
${tokenRow(x)}
${rollRow(x)}
<div class="en-actions"><button data-e="init">${on ? "Quitar de la iniciativa" : "Añadir a la iniciativa"}</button>
<button data-e="dup">Duplicar</button><button data-e="exp">Exportar</button><button data-e="del"${armed === x.id ? ' class="dmg"' : ""}>${armed === x.id ? "Confirmar borrado" : "Eliminar"}</button></div></article>`;
  };
  function render(){
    if (box.hidden || !isGM()) return;
    if (loadedKey !== key()) load();
    box.innerHTML = `<div class="en-top"><h2>Tarjetas de enemigos comunes</h2><span class="en-tools"><select data-target aria-label="Tiradas visibles para">${[["everyone","Tiradas: todos"],["gm_only","Tiradas: solo GM"]].map(([v, t]) => `<option value="${v}"${v === target ? " selected" : ""}>${t}</option>`).join("")}</select><button data-e="imp">Importar</button><button data-e="expall">Exportar todos</button><button data-e="new">Crear enemigo</button></span></div>`
      + (list.map(card).join("") || '<div class="empty">Aún no hay enemigos. Pulsa "Crear enemigo" para rellenar la primera tarjeta.</div>');
  }
  /* Cambios en la cola: solo se actualizan los botones, para no interrumpir lo que se esté escribiendo */
  function sync(){
    box.querySelectorAll(".en").forEach(el => {
      const x = find(el.dataset.id); if (!x) return;
      const on = inCombat(x);
      el.classList.toggle("on", on);
      el.querySelector('[data-e="init"]').textContent = on ? "Quitar de la iniciativa" : "Añadir a la iniciativa";
    });
  }

  box.addEventListener("input", e => {
    const x = find(e.target.closest(".en")?.dataset.id), f = e.target.dataset.f;
    if (x && f && f !== "salud" && f !== "mental"){ x[f] = e.target.value; save(); }
  });
  box.addEventListener("change", e => {
    if (e.target.dataset.target !== undefined){ target = e.target.value; try { localStorage.setItem(TKEY, target); } catch(_){} return; }                 // nombre o iniciativa: se refleja en la cola
    const x = find(e.target.closest(".en")?.dataset.id), f = e.target.dataset.f;
    if (x && (f === "salud" || f === "mental")){       // cambiar el máximo desplaza el actual, como en la ficha
      const old = maxOf(x[f]), max = maxOf(e.target.value), cur = old ? curOf(x, f) : max;
      x[f + "C"] = max ? Math.min(max, Math.max(0, cur + (old ? max - old : 0))) : "";
      x[f] = e.target.value = max || ""; save(); paint(e.target.closest(".en-meter"), x);
    }
    if (x && (f === "name" || f === "ini") && inCombat(x) && x.ini !== "") toQueue(x);
    if (x && f === "name") renameToken(x);
  });
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-e]"); if (!b || !isGM()) return;
    const x = find(b.closest(".en")?.dataset.id), a = b.dataset.e;
    if (a === "new"){ const n = create(); list.push(n); save(); render(); box.querySelector(`[data-id="${n.id}"] input`)?.select(); return; }
    if (a === "imp") return picker.click();
    if (a === "expall") return exportar(list, "enemigos-dones");
    if (!x) return;
    if (a === "roll") return roll(x);
    if (a === "apply") return apply(b.closest(".en-meter"), x);
    if (a === "exp") return exportar([x], x.name || "enemigo");
    if (a === "init"){
      if (!getOBR()) return msg("La iniciativa solo funciona dentro de Owlbear Rodeo.");
      if (inCombat(x)) return leave(x);
      if (x.ini === ""){ box.querySelector(`[data-id="${x.id}"] [data-f="ini"]`).focus(); return msg("Escribe la iniciativa del enemigo antes de añadirlo."); }
      return toQueue(x);
    }
    if (["pick", "deploy", "link", "unlink"].includes(a)){
      if (!getOBR()) return msg("Los tokens solo funcionan dentro de Owlbear Rodeo.");
      return ({ pick, deploy, link, unlink:x => setToken(x, "") })[a](x).catch?.(err => msg("No se pudo completar: " + (err?.error?.message || err?.message || err)));
    }
    if (a === "dup") duplicate(x);
    if (a === "del"){
      if (armed !== x.id){ armed = x.id; render(); setTimeout(() => { if (armed === x.id){ armed = ""; sync(); const d = box.querySelector(`[data-id="${x.id}"] [data-e="del"]`); if (d){ d.textContent = "Eliminar"; d.className = ""; } } }, 4000); return; }
      armed = "";
      if (getOBR() && inCombat(x)) leave(x);
      list = list.filter(y => y !== x);
    }
    save(); render();
  });
  box.addEventListener("keydown", e => {
    if (e.key !== "Enter") return;
    if (e.target.dataset.f === "mod"){ const y = find(e.target.closest(".en").dataset.id); if (y) roll(y); return; }
    if (!e.target.classList.contains("en-amt")) return;
    e.preventDefault();
    const x = find(e.target.closest(".en").dataset.id); if (x) apply(e.target.closest(".en-meter"), x);
  });
  /* Panel acoplado y ventana flotante comparten los datos */
  window.addEventListener("storage", e => { if (e.key === loadedKey){ load(); render(); } });

  return { render, sync };
}
