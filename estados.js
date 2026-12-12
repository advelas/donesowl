/* Catálogo de estados y lógica compartida (la usan index.html y background.html) */

export const TIER_COLOR = { 1: "#7dbf86", 2: "#b9c93c", 3: "#f4e23c", 4: "#f7b97b" };

// dur: ciclos de duración (null = variable). stack: se puede apilar. max: máximo de stacks.
export const BUILTIN = [
  { id:"aturdido", name:"Aturdido", tier:1, dur:1, stack:false, max:1,
    desc:"Indefenso. No se pueden realizar acciones que no sean de movimiento. MOV/2." },
  { id:"congelado", name:"Congelado", tier:1, dur:7, stack:false, max:1,
    desc:"Salud del hielo = LVL del Don de quien te congeló ×3. Todo daño sobrante al hielo se hace al PJ o PNJ congelado. Turno completo: VIG+ATL para romper el hielo. Si no se libera tras los 7 ciclos, provoca la muerte del PJ o PNJ." },
  { id:"paralizado", name:"Paralizado", tier:1, dur:1, stack:false, max:1,
    desc:"Indefenso. Inmóvil." },
  { id:"confundido", name:"Confundido", tier:2, dur:null, stack:false, max:1,
    desc:"Dura hasta que haga o le hagan daño. Randomización de objetivos a la vista a dañar al comienzo del turno. Está obligado a usar todas las acciones y reacciones para hacer daño a ese objetivo." },
  { id:"dormido", name:"Dormido", tier:2, dur:null, stack:false, max:1,
    desc:"Postrado. Inconsciente. Se despierta con una acción para despertarlo o al recibir daño." },
  { id:"quemado", name:"Quemado", tier:2, dur:null, stack:true, max:10,
    desc:"X d8 de daño energético al comienzo del turno (X = stacks). Turno completo: apagar el fuego." },
  { id:"cegado", name:"Cegado", tier:2, dur:1, stack:false, max:1,
    desc:"MOV/2. Visión de 10 mts para hacer objetivo. Al usar una acción para atacar, tirada de PSI+PER media; si no es efectiva, el ataque falla." },
  { id:"enfermizo", name:"Enfermizo", tier:2, dur:1, stack:false, max:1,
    desc:"-3 a MOV y a las tiradas de VIG y FIS." },
  { id:"desconcertado", name:"Desconcertado", tier:2, dur:2, stack:false, max:1,
    desc:"-3 a tiradas de PSI, MEN y SOC. PSI+PER media al comienzo del turno para limpiarlo." },
  { id:"atemorizado", name:"Atemorizado", tier:2, dur:1, stack:false, max:1,
    desc:"Instantáneo. Al recibir este estado se mueve MOV×2 gratis en la dirección contraria de la fuente del temor." },
  { id:"sangrado", name:"Sangrado", tier:2, dur:null, stack:false, max:1,
    desc:"Después de cada acción, 1d6 de daño físico. Gastar una acción para remover el estado." },
  { id:"ralentizado", name:"Ralentizado", tier:2, dur:null, stack:false, max:1,
    desc:"Cada casillero cuesta el doble de moverse. -2 a salvaciones de VIG o FIS." },
  { id:"deslumbrado", name:"Deslumbrado", tier:3, dur:2, stack:false, max:1,
    desc:"Al usar una acción para atacar, tirada de PSI+PRE baja. Si no es efectiva, el ataque falla." },
  { id:"indefenso", name:"Indefenso", tier:3, dur:1, stack:false, max:1,
    desc:"No más de un ciclo. La defensa es 0." },
  { id:"agarrado", name:"Agarrado", tier:3, dur:null, stack:false, max:1,
    desc:"Inmóvil. Quienes atacan a alguien agarrado tienen +2 al ataque, siempre y cuando no lo estén agarrando." },
  { id:"agarrando", name:"Agarrando", tier:3, dur:null, stack:false, max:1,
    desc:"Quienes atacan a alguien que está agarrando a otro tienen +2 al ataque, siempre y cuando no lo estén agarrando." },
  { id:"postrado", name:"Postrado", tier:3, dur:null, stack:false, max:1,
    desc:"Movimiento/2. -4 a la defensa CC. +4 a la defensa de rango. Para pararse se usa la mitad del movimiento de la acción de movimiento." },
  { id:"inmovilizado", name:"Inmovilizado", tier:3, dur:1, stack:false, max:1,
    desc:"No más de un ciclo. No puede usar acciones de movimiento." },
  { id:"desprevenido", name:"Desprevenido", tier:4, dur:null, stack:false, max:1,
    desc:"-4 a la defensa." },
  { id:"cayendo", name:"Cayendo", tier:4, dur:null, stack:false, max:1,
    desc:"Inmóvil. -4 a la defensa. Caes 8 mts por turno. Cualquier PJ o PNJ con movimiento vertical al comienzo del turno puede cancelar este estado." },
  { id:"intimidado", name:"Intimidado", tier:4, dur:null, stack:true, max:3,
    desc:"Malus al atacar a quien lo intimidó según el stage: 1 = -2, 2 = -4, 3 = -6. Cada stage se acumula con una nueva instancia. Si el intimidado le hace daño a quien lo intimidó, se resta 1 stage. Intimidar: Acción · 20 mts · SOC+PRE vs CD PSI+MEN+PRE del objetivo." },
  { id:"encantado", name:"Encantado", tier:4, dur:null, stack:true, max:3,
    desc:"Probabilidad de fallar al atacar a quien lo encantó según el stage: 1 = 25%, 2 = 50%, 3 = 75%. Cada stage se acumula con una nueva instancia. Si el encantado le hace daño a quien lo encantó, se resta 1 stage. Encantar: Acción · 20 mts · SOC+CAR vs CD PSI+MEN+PRE del objetivo." },
];

const clampN = (v, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null; };
export const okIcon = u => typeof u === "string" && /^https:\/\/[^\s"'()<>\\]{1,300}$/.test(u);

/* Catálogo vigente = estados de fábrica + cambios del GM + estados creados por el GM.
   stored = { over: { id: { name, tier, desc, icon, mime, dur, stack, max, off } }, custom: [ { id, name, tier, dur, stack, max, desc, icon, priv, allow: [idJugador] } ] } */
export function mergeDefs(stored){
  const over = stored && typeof stored.over === "object" && stored.over ? stored.over : {};
  const out = BUILTIN.map(b => {
    const o = over[b.id] && typeof over[b.id] === "object" ? over[b.id] : {};
    const stack = "stack" in o ? !!o.stack : b.stack;
    const dur = "dur" in o ? (o.dur === null ? null : clampN(o.dur, 1, 99)) : b.dur;
    const max = stack ? (clampN("max" in o ? o.max : b.max, 1, 99) ?? 3) : 1;
    const icon = okIcon(o.icon) ? o.icon : "";
    const txt = (v, fb, n) => typeof v === "string" && v.trim() ? v.trim().slice(0, n) : fb;
    return {
      ...b, name: txt(o.name, b.name, 30), tier: clampN("tier" in o ? o.tier : b.tier, 1, 4) ?? b.tier,
      desc: "desc" in o ? String(o.desc ?? "").slice(0, 300) : b.desc,
      dur, stack, max, off: !!o.off, builtin: true, priv: false, allow: [],
      icon, mime: icon ? (/^image\/[a-z0-9.+-]{1,30}$/.test(o.mime ?? "") ? o.mime : "image/png") : "image/svg+xml",
      mod: ["name", "tier", "desc", "icon", "dur", "stack", "max"].some(k => k in o)      // tiene cambios del GM
    };
  });
  const custom = Array.isArray(stored?.custom) ? stored.custom : [];
  for (const c of custom.slice(0, 60)){
    if (!c || typeof c.id !== "string" || !/^c_[a-z0-9]{1,24}$/.test(c.id)) continue;
    const stack = !!c.stack;
    out.push({
      id: c.id, name: String(c.name ?? "").slice(0, 30) || "Estado", tier: clampN(c.tier, 1, 4) ?? 3,
      dur: c.dur === null || c.dur === undefined ? null : clampN(c.dur, 1, 99),
      stack, max: stack ? (clampN(c.max, 1, 99) ?? 3) : 1,
      desc: String(c.desc ?? "").slice(0, 300), icon: okIcon(c.icon) ? c.icon : "", builtin: false, off: false,
      mime: /^image\/[a-z0-9.+-]{1,30}$/.test(c.mime ?? "") ? c.mime : "image/png",
      priv: c.priv !== false,         // los estados del GM son privados salvo que él diga lo contrario
      allow: Array.isArray(c.allow) ? [...new Set(c.allow.filter(x => typeof x === "string" && x && x.length <= 80))].slice(0, 30) : []   // jugadores que pueden verlo y colocarlo
    });
  }
  return out;
}
/* Tipo de imagen del ícono (se usa al dibujarlo sobre el token) */
export const iconMime = d => d.icon ? (d.mime || "image/png") : "image/svg+xml";
export const iconSrc = d => d.icon || (d.builtin ? `estados/${d.id}.svg` : "estados/_default.svg");

/* Instancias de estados puestos en el combate: { t: objetivo, s: estado, n: stacks, d: ciclos restantes (null = variable), src: quien lo puso } */
export function normS(s){
  const l = s?.list;
  return Array.isArray(l) ? l.filter(x => x && typeof x.t === "string" && typeof x.s === "string").map(x => ({
    t: x.t, s: x.s, n: clampN(x.n, 1, 99) ?? 1,
    d: x.d === null || x.d === undefined ? null : (clampN(x.d, 1, 99) ?? 1), src: x.src === undefined ? x.t : String(x.src ?? ""), auto: !!x.auto
  })) : [];
}
/* Versión compacta para guardar en la sala (que tiene muy poco espacio): se omiten los valores por defecto */
export function packS(L){
  return L.map(x => ({ t: x.t, s: x.s, ...(x.n > 1 ? { n: x.n } : {}), ...(x.d !== null ? { d: x.d } : {}), ...(x.src && x.src !== x.t ? { src: x.src } : {}), ...(x.auto ? { auto: true } : {}) }));
}
export function statusApply(L, def, tId, sId){
  const i = L.findIndex(x => x.t === tId && x.s === def.id);
  if (i >= 0){
    const o = L[i], out = [...L];
    out[i] = { ...o, n: def.stack ? Math.min(def.max, o.n + 1) : 1, d: def.dur, src: sId, auto: false };   // un estado puesto a mano deja de ser automático
    return out;
  }
  return [...L, { t: tId, s: def.id, n: 1, d: def.dur, src: sId }];
}
/* Empieza el turno de srcId: sus estados con duración bajan 1 ciclo; los que llegan a 0 se van */
export function statusTick(L, srcId){
  const gone = [], out = [];
  for (const x of L){
    if (x.src === srcId && x.d !== null){
      const d = x.d - 1;
      if (d <= 0) gone.push(x); else out.push({ ...x, d });
    } else out.push(x);
  }
  return { L: out, gone };
}
