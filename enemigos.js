/* Tracker de enemigos comunes (solo GM). Se guarda en el navegador del GM, por sala:
   los jugadores no lo ven y no consume los 16 kB de la sala. */
const STATS = [["ini","Iniciativa"],["salud","Salud"],["mental","Salud mental"],["defCC","Defensa CC"],["defR","Defensa rango"],["defM","Defensa mental"]];
const splitName = n => { const m = String(n).trim().match(/^(.*?)\s*(\d+)?$/); return { base: m[1] || "Enemigo", num: m[2] ? Number(m[2]) : null }; };

export function createEnemies({ box, getOBR, getCombat, send, isGM, esc, msg }){
  let list = [], loadedKey = "", armed = "";
  const key = () => "donesowl-enemigos:" + (getOBR()?.room?.id || "local");
  const uid = () => "enemy-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const inCombat = id => getCombat().list.some(e => e.id === id);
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
    send({ type:"combat", op:"add", entry:{ id:x.id, name:x.name.trim() || "Enemigo", val:Number(x.ini), owner:"" } });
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
      if (inCombat(src.id)) toQueue(src);
    }
    const copy = { ...src, id:uid(), name:`${base.slice(0, 36)} ${max + 1}` };
    let at = list.indexOf(src);
    list.forEach((x, i) => { if (same.includes(x)) at = Math.max(at, i); });
    list.splice(at + 1, 0, copy);
  }

  const card = x => {
    const on = inCombat(x.id);
    return `<article class="en${on ? " on" : ""}" data-id="${esc(x.id)}">
<div class="en-head"><label class="en-name">Nombre<input data-f="name" maxlength="40" value="${esc(x.name)}"></label>
<label class="en-cat">Categoría<input data-f="cat" maxlength="10" value="${esc(x.cat)}"></label></div>
<div class="en-body"><label class="en-apps">Aplicaciones<textarea data-f="apps" rows="6" maxlength="600">${esc(x.apps)}</textarea></label>
<div class="en-stats">${STATS.map(([k, l]) => `<label>${l}<input type="number" data-f="${k}" value="${esc(x[k])}"></label>`).join("")}</div></div>
<div class="en-actions"><button data-e="init">${on ? "Quitar de la iniciativa" : "Añadir a la iniciativa"}</button>
<button data-e="dup">Duplicar</button><button data-e="del"${armed === x.id ? ' class="dmg"' : ""}>${armed === x.id ? "Confirmar borrado" : "Eliminar"}</button></div></article>`;
  };
  function render(){
    if (box.hidden || !isGM()) return;
    if (loadedKey !== key()) load();
    box.innerHTML = `<div class="en-top"><h2>Tarjetas de enemigos comunes</h2><button data-e="new">Crear enemigo</button></div>`
      + (list.map(card).join("") || '<div class="empty">Aún no hay enemigos. Pulsa "Crear enemigo" para rellenar la primera tarjeta.</div>');
  }
  /* Cambios en la cola: solo se actualizan los botones, para no interrumpir lo que se esté escribiendo */
  function sync(){
    box.querySelectorAll(".en").forEach(el => {
      const on = inCombat(el.dataset.id);
      el.classList.toggle("on", on);
      el.querySelector('[data-e="init"]').textContent = on ? "Quitar de la iniciativa" : "Añadir a la iniciativa";
    });
  }

  box.addEventListener("input", e => {
    const x = find(e.target.closest(".en")?.dataset.id), f = e.target.dataset.f;
    if (x && f){ x[f] = e.target.value; save(); }
  });
  box.addEventListener("change", e => {                 // nombre o iniciativa: se refleja en la cola
    const x = find(e.target.closest(".en")?.dataset.id), f = e.target.dataset.f;
    if (x && (f === "name" || f === "ini") && inCombat(x.id) && x.ini !== "") toQueue(x);
  });
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-e]"); if (!b || !isGM()) return;
    const x = find(b.closest(".en")?.dataset.id), a = b.dataset.e;
    if (a === "new"){ const n = create(); list.push(n); save(); render(); box.querySelector(`[data-id="${n.id}"] input`)?.select(); return; }
    if (!x) return;
    if (a === "init"){
      if (!getOBR()) return msg("La iniciativa solo funciona dentro de Owlbear Rodeo.");
      if (inCombat(x.id)) return send({ type:"combat", op:"remove", id:x.id });
      if (x.ini === ""){ box.querySelector(`[data-id="${x.id}"] [data-f="ini"]`).focus(); return msg("Escribe la iniciativa del enemigo antes de añadirlo."); }
      return toQueue(x);
    }
    if (a === "dup") duplicate(x);
    if (a === "del"){
      if (armed !== x.id){ armed = x.id; render(); setTimeout(() => { if (armed === x.id){ armed = ""; sync(); const d = box.querySelector(`[data-id="${x.id}"] [data-e="del"]`); if (d){ d.textContent = "Eliminar"; d.className = ""; } } }, 4000); return; }
      armed = "";
      if (getOBR() && inCombat(x.id)) send({ type:"combat", op:"remove", id:x.id });
      list = list.filter(y => y !== x);
    }
    save(); render();
  });
  /* Panel acoplado y ventana flotante comparten los datos */
  window.addEventListener("storage", e => { if (e.key === loadedKey){ load(); render(); } });

  return { render, sync };
}
