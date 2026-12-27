// Which powers turn the fighter into something else and stay that way. Boosts (flight, overdrive, cloak, disc) are timed instead.
const STAYS = new Set([...Object.keys(FORMS).map((k) => "x_" + k), "h_shift", "h_grow", "h_shrink", "h_rage", "g_mecha", "g_mrage", "g_ybond", "g_frage2", "r_armor", "e_fliving", "e_lliving", "e_iarmor", "e_erock"]);
const cpuRun = (f) => mode == "demo" || f.side == 1 && mode != "vs";
// May this fighter change now? A computer player that is already changed keeps its form.
const formGate = (f, id) => {
  if (f.formId == id && cpuRun(f)) return false;
  if (f.formCd > 0) { f.formNo = 40; spark2(f.x + f.dir * 30, f.y - 80, 6, "#9aa0b8", 2); return false; }
  return true;
};
// The same button changes back; another form's button changes straight into that form
const changeTo = (f, id, go) => {
  if (f.hp <= 0) return; f.formCd = FORMCD;
  const back = f.formId == id; unform(f);
  if (back) { burst2(f.x, f.y - 70, f.c.glow, 60); shake = Math.max(shake, 4); return; }
  staying = id; try { go(); } finally { staying = null; }
};
for (const k in ABILITIES) { const a = ABILITIES[k]; if (STAYS.has(a.spell) || a.kind == "beast") a.t = a.t.replace(/ Press again to change back\.?/, "").replace(/ for a while/, "") + " Stays on until you press it again. All forms share an 8 second cooldown."; }
