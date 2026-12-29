/* Personajes importantes (solo GM): hojas como las de los jugadores, guardadas en este navegador por sala */
export function createNpcs(c){
  const { box, getOBR, isGM, esc, msg } = c;
  let list = [], loaded = "", armed = "", updating = "", target = "everyone", listening = false;
  const open = new Set(), results = new Map(), pending = new Map();
  const key = () => "donesowl-pj:" + (getOBR()?.room?.id || "local");
  const save = () => { try { localStorage.setItem(loaded, JSON.stringify(list)); } catch(e){ msg("No se pudo guardar en este navegador."); } };
  const load = () => { loaded = key(); try { list = JSON.parse(localStorage.getItem(loaded)) || []; } catch(e){ list = []; } };
  const pen = x => ["salud", "saludMen"].reduce((a, k) => a + c.penalty(x.stats[k]), 0);
  const fields = group => c.SHEET.filter(([t]) => c.ROLL_GROUP[t] === group).flatMap(([, f]) => f);
  const options = (x, group, title) => `<option value="">${title}</option>` + fields(group).map(([k, l]) =>
    `<option value="${k}"${x[group] === k ? " selected" : ""}>${esc(l)} (${x.data[k] ?? 0})</option>`).join("");

  const meter = ([k, s]) => `<div class="en-meter" data-k="${k}"><div class="en-mtop"><b>${esc(s.label)}</b><span class="en-val">${s.cur} / ${s.max}</span></div>
<div class="en-bar"><i style="width:${s.max ? s.cur / s.max * 100 : 0}%;background:${esc(s.color)}"></i></div>
<div class="en-row"><input class="en-amt" placeholder="-3 / +2" autocomplete="off" aria-label="${esc(s.label)}"><button data-n="apply">Aplicar</button><label>Máx <input type="number" min="0" data-max value="${s.max}"></label></div></div>`;
  const card = x => `<details class="en" data-id="${x.id}"${open.has(x.id) ? " open" : ""}>
<summary><b>${esc(x.name)}</b> · Salud ${x.stats.salud.cur}/${x.stats.salud.max} · Mental ${x.stats.saludMen.cur}/${x.stats.saludMen.max}</summary>
<div class="pj-body"><label>Nombre <input data-f="name" maxlength="40" value="${esc(x.name)}"></label>
<div class="pj-roll"><select data-f="base" aria-label="Característica o aptitud">${options(x, "base", "Característica / aptitud")}</select>
<select data-f="skill" aria-label="Habilidad">${options(x, "skill", "Habilidad")}</select>
<input data-f="mod" placeholder="Modificadores: +2 o -1" value="${esc(x.mod || "")}"><button data-n="roll">Tirar</button></div>
${pen(x) ? `<small class="pj-pen">Penalizador por heridas: -${pen(x)}</small>` : ""}<output>${esc(results.get(x.id) || "")}</output>
<div class="pj-meters">${Object.entries(x.stats).map(meter).join("")}</div>
<div class="dsheet">${c.SHEET.map(([t, f]) => `<section class="sh"><h4>${t}</h4>${f.map(([k, l]) => `<div class="kv"><span>${l}</span><span class="kvb">${x.data[k] ?? "–"}</span></div>`).join("")}</section>`).join("")}</div>
${c.learnedHTML({ don:x.don.apps, tec:x.tec, mov:x.mov })}
<div class="en-actions"><button data-n="update">Actualizar hoja</button><button data-n="del">${armed === x.id ? "Confirmar borrado" : "Eliminar"}</button></div></div></details>`;
  function render(){
    if (box.hidden || !isGM()) return;
    if (loaded !== key()) load();
    box.innerHTML = `<div class="en-top"><h2>Personajes importantes</h2><span class="en-tools"><select data-target aria-label="Tiradas visibles para">${[["everyone","Tiradas: todos"],["gm_only","Tiradas: solo GM"]].map(([v, t]) => `<option value="${v}"${v === target ? " selected" : ""}>${t}</option>`).join("")}</select><button data-n="new">Cargar hoja</button></span></div>`
      + (list.map(card).join("") || '<div class="empty">Carga el Excel o CSV de un personaje para empezar.</div>');
  }

  const picker = document.createElement("input");
  picker.type = "file"; picker.accept = ".xlsx,.xlsm,.csv";
  picker.onchange = async () => {
    const f = picker.files[0]; picker.value = ""; if (!f) return;
    try {
      const XLSX = await c.loadXLSX();
      const wb = /\.csv$/i.test(f.name) ? XLSX.read(await f.text(), { type:"string" }) : XLSX.read(await f.arrayBuffer(), { type:"array" });
      const map = c.parseSheet(XLSX, wb);
      if (!map) return msg('No encontré la pestaña "Lista de cálculo".');
      const old = list.find(y => y.id === updating);
      const x = old || { id:"pj" + Date.now().toString(36), name:f.name.replace(/\.\w+$/, "").slice(0, 40), data:{}, don:{ name:"", apps:[] }, tec:[], mov:[], stats:c.DEFAULT().stats };
      let n = 0;
      for (const [k, , label] of c.ALL_FIELDS) if (label in map){ x.data[k] = Math.round(map[label]); n++; }
      for (const [label, k] of Object.entries(c.IMPORT_MAX)) if (label in map){ setMax(x.stats[k], Math.max(1, Math.round(map[label]))); n++; }
      if (!n) return msg("No reconocí ningún dato en la hoja.");
      const don = c.parseDon(XLSX, wb), { tec, mov } = c.parseLearned(XLSX, wb);
      if (don && (don.name || don.apps.length)) x.don = don;
      if (tec) x.tec = c.cleanList(tec, "s");
      if (mov) x.mov = c.cleanList(mov, "t");
      if (!old) list.push(x);
      open.add(x.id); save(); render();
    } catch(e){ msg("No se pudo leer el archivo: " + e.message); }
  };
  /* Cambiar el máximo conserva el daño recibido */
  function setMax(s, max){ s.cur = Math.min(max, Math.max(0, s.cur + max - s.max)); s.max = max; }

  async function roll(x){
    const OBR = getOBR(); if (!OBR) return msg("Las tiradas solo funcionan dentro de Owlbear Rodeo.");
    if (!x.base || !x.skill) return msg("Elige característica o aptitud y habilidad.");
    const mod = String(x.mod || "").trim() ? c.parseDelta(x.mod, "+") : 0;
    if (mod === null) return msg("Modificador no válido. Ej.: 2, -1 o 3-1");
    if (!(await c.checkDicePlus())) return msg("No encuentro Dice+ en la sala.");
    if (!listening){
      listening = true;
      for (const ch of ["roll-result", "roll-error"]) OBR.broadcast.onMessage(`${c.SRC}/${ch}`, ev => {
        const d = ev.data, id = d && pending.get(d.rollId); if (!id) return;
        pending.delete(d.rollId);
        results.set(id, d.error ? "Error de Dice+: " + d.error : `Total ${d.result?.totalValue}: ${d.result?.rollSummary ?? ""}`); render();
      });
    }
    const total = (x.data[x.base] || 0) + (x.data[x.skill] || 0) + mod - pen(x);
    const rollId = "roll_pj_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    pending.set(rollId, x.id); results.set(x.id, "Tirando…"); render();
    OBR.broadcast.sendMessage("dice-plus/roll-request", { rollId, playerId:c.getSelfId(), playerName:await OBR.player.getName(), rollTarget:target,
      diceNotation:c.BASE_DICE + (total ? (total > 0 ? "+" : "") + total : "") + " #Tirada de " + x.name.replace(/#/g, ""),
      showResults:true, timestamp:Date.now(), source:c.SRC }, { destination:"ALL" });
  }

  const current = el => list.find(x => x.id === el.closest("details")?.dataset.id);
  function apply(el, x){
    const m = el.closest(".en-meter"), s = x.stats[m.dataset.k], d = c.parseDelta(m.querySelector(".en-amt").value);
    if (d === null) return msg("Usa números con + o -. Sin signo, resta.");
    s.cur = Math.min(s.max, Math.max(0, s.cur + d)); save(); render();
  }
  box.addEventListener("toggle", e => { const id = e.target.dataset?.id; if (id) e.target.open ? open.add(id) : open.delete(id); }, true);
  box.addEventListener("input", e => { const x = current(e.target); if (x && e.target.dataset.f === "mod"){ x.mod = e.target.value; save(); } });
  box.addEventListener("change", e => {
    const t = e.target, x = current(t);
    if (t.dataset.target !== undefined){ target = t.value; return; }
    if (!x) return;
    if ("max" in t.dataset) setMax(x.stats[t.closest(".en-meter").dataset.k], Math.max(0, Math.floor(Number(t.value)) || 0));
    else if (["name", "base", "skill"].includes(t.dataset.f)) x[t.dataset.f] = t.value.trim() || (t.dataset.f === "name" ? x.name : "");
    else return;
    save(); render();
  });
  box.addEventListener("keydown", e => {
    const x = e.key === "Enter" && current(e.target); if (!x) return;
    if (e.target.classList.contains("en-amt")) apply(e.target, x); else if (e.target.dataset.f === "mod") roll(x);
  });
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-n]"); if (!b || !isGM()) return;
    const a = b.dataset.n, x = current(b);
    if (a === "new" || a === "update"){ updating = a === "update" ? x.id : ""; return picker.click(); }
    if (!x) return;
    if (a === "apply") apply(b, x);
    if (a === "roll") roll(x);
    if (a === "del"){
      if (armed !== x.id){ armed = x.id; setTimeout(() => { if (armed === x.id){ armed = ""; render(); } }, 4000); }
      else { armed = ""; list = list.filter(y => y !== x); save(); }
      render();
    }
  });
  return { render };
}
