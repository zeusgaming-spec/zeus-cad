
// ---------- Spoj na stěnu: rybina nebo kolíky (výstupek na jednom dílu, drážka na druhém) ----------
const spojP = { mode: 'add', type: 'auto', c: 0.2, rot: false, w: 0, L: 0, D: 0 }; // w/L/D = vlastní rozměry (0 = automaticky)
function spojFrame(obj, reg, point) { // osy plochy + úsek materiálu pod kliknutím (automaticky na střed stěny)
  const n = reg.normal.clone(), ref = Math.abs(n.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, -1);
  const v = ref.addScaledVector(n, -ref.dot(n)).normalize(), u = v.clone().cross(n).normalize();
  const o = point.clone(), uc = 0, vc = 0, U = [], V = [];
  for (const e of reg.outline) { const a = e.u.clone().sub(o), b = e.v.clone().sub(o), au = a.dot(u), bu = b.dot(u), av = a.dot(v), bv = b.dot(v);
    if ((au - uc) * (bu - uc) < 0) { const t = (uc - au) / (bu - au); V.push(av + t * (bv - av)); }
    if ((av - vc) * (bv - vc) < 0) { const t = (vc - av) / (bv - av); U.push(au + t * (bu - au)); } }
  const span = (L, x) => { L.sort((a, b) => a - b); let lo = null, hi = null; for (const y of L) { if (y <= x) lo = y; else { hi = y; break; } } return lo === null || hi === null ? null : [lo, hi]; };
  const su = span(U, uc), sv = span(V, vc); if (!su || !sv) return null;
  const c = o.clone().addScaledVector(u, (su[0] + su[1]) / 2).addScaledVector(v, (sv[0] + sv[1]) / 2);
  const wu = su[1] - su[0], wv = sv[1] - sv[0];
  // A = napříč (kratší rozměr), S = podél (delší rozměr = směr zasunutí rybiny)
  const [A, wa, wl] = wu <= wv ? [u, wu, wv] : [v, wv, wu];
  return { obj, n, A: A.clone(), c, wa, wl };
}
function spojKind(F) { const t = spojP.type === 'auto' ? (F.wa >= 8 ? 'rybina' : 'koliky') : spojP.type; return t; }
function spojGeo(F, add) {
  const k = spojKind(F), cl = add ? 0 : spojP.c, s = F.wa, parts = [];
  if (k === 'rybina') {
    if (s < 6) return { err: 'Stěna je tu jen ' + s.toFixed(1) + ' mm – na rybinu potřebuju aspoň 6 mm. Zkus Kolíky nebo silnější místo.' };
    const a = (spojP.w || s * 0.44) / 2, b = a * 1.55, L = spojP.L || Math.min(s * 0.5, 10), D0 = spojP.D || F.wl, D = add ? D0 : D0 + (spojP.D ? 2 * cl : 2);
    const pts = add ? [[-a, -0.4], [a, -0.4], [b, L], [-b, L]] : [[-(a + cl), 0.4], [-(b + cl), -L - cl], [b + cl, -L - cl], [a + cl, 0.4]];
    const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false }); g.translate(0, 0, -D / 2); parts.push(g); var dims = { w: 2 * a, L, D: D0 };
  } else {
    if (s < 4) return { err: 'Stěna je tu jen ' + s.toFixed(1) + ' mm – na kolík potřebuju aspoň 4 mm.' };
    const r = spojP.w ? spojP.w / 2 : Math.min(2.5, s * 0.3), L = spojP.L || Math.min(8, Math.max(4, r * 3)), cnt = F.wl > r * 12 ? 2 : 1;
    for (let i = 0; i < cnt; i++) { const z = cnt === 1 ? 0 : (i ? 1 : -1) * F.wl * 0.3;
      const g = add ? new THREE.CylinderGeometry(r, r, L + 0.4, 32) : new THREE.CylinderGeometry(r + cl, r + cl, L + cl + 0.8, 32);
      g.translate(0, add ? (L - 0.4) / 2 : -(L + cl) / 2 + 0.4, z); parts.push(g); }
    var dims = { w: 2 * r, L };
  }
  const arr = []; for (const p of parts) { const q = p.index ? p.toNonIndexed() : p; arr.push(...q.attributes.position.array); p.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  const S = F.A.clone().cross(F.n).normalize(), M = new THREE.Matrix4().makeBasis(F.A, F.n, S).setPosition(F.c);
  g.applyMatrix4(M); g.computeVertexNormals(); return { g, k, dims };
}
function spojStart(h) {
  const F = h.F; ePending = { kind: 'spoj' };
  const turn = () => { F.A = F.A.clone().cross(F.n).normalize(); [F.wa, F.wl] = [F.wl, F.wa]; }; if (spojP.rot) turn();
  const f1 = v => String(Math.round(v * 10) / 10);
  const upd = (fill = true) => { const r = spojGeo(F, spojP.mode === 'add');
 showPreview(r.g || null, ePrevMatCut); inf.textContent = r.err || ((r.k === 'rybina' ? 'Rybina' : 'Kolíky') + ' · stěna ' + F.wa.toFixed(1) + ' × ' + F.wl.toFixed(1) + ' mm'); return r; };
  ePop.innerHTML = ''; const inf = document.createElement('span');
  const md = document.createElement('button'), mdT = () => md.textContent = spojP.mode === 'add' ? '➕ Výstupek' : '✂ Drážka';
  const ty = document.createElement('select'); [['auto', 'Automaticky'], ['rybina', 'Rybina'], ['koliky', 'Kolíky']].forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; ty.append(o); }); ty.value = spojP.type;
  const cl = document.createElement('span'); cl.textContent = 'Vůle'; const ci = document.createElement('input'); ci.type = 'number'; ci.step = '0.05'; ci.min = '0'; ci.value = spojP.c; ci.style.width = '56px';
  const mm = document.createElement('span'); mm.textContent = 'mm'; const ok = document.createElement('button'); ok.textContent = 'Použít';
  const rt = document.createElement('button'); rt.textContent = '↻ Otočit 90°'; rt.title = 'Otočí výstupek/drážku o 90° (směr zasouvání). Druhý díl se otočí stejně.';
  rt.onclick = () => { turn(); spojP.rot = !spojP.rot; upd(); };
  mdT(); ePop.append(md, rt, ty, cl, ci, mm, ok, inf);
  md.onclick = () => { spojP.mode = spojP.mode === 'add' ? 'cut' : 'add'; mdT(); upd(); };
  ty.onchange = () => { spojP.type = ty.value; upd(); };
  ci.oninput = () => { const v = +ci.value; if (v >= 0) { spojP.c = v; upd(); } };
  ci.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Enter') go(); if (ev.key === 'Escape') cancelPending(); };
  const go = () => { const add = spojP.mode === 'add', r = spojGeo(F, add); if (r.err) return toast(r.err); cancelPending();
    const sp = { F: { n: F.n.toArray(), A: F.A.toArray(), c: F.c.toArray(), wa: F.wa, wl: F.wl }, add, type: spojP.type, c: spojP.c, w: r.dims.w, L: r.dims.L, D: r.dims.D || 0 };
    applyEdit(F.obj, r.g, add, add ? 'Výstupek hotový – teď klikni na protější stěnu druhého dílu (Drážka)' : 'Drážka hotová', { spoj: sp });
    spojP.mode = add ? 'cut' : 'add'; if (!add) { spojP.rot = false; spojP.w = spojP.L = spojP.D = 0; } };
  ok.onclick = go; Object.assign(ePop.style, { left: 'auto', top: 'auto', right: '16px', bottom: '16px', transform: 'none', display: 'flex' }); upd();
}

var spojLiveT = 0;
function spojParams(m, box) { // rozměry hotového spoje – úprava přepočítá výstupek/drážku na původním dílu
  const S = m.userData.spoj, ch = m.userData.children?.[0]; if (!ch) return;
  const h = document.createElement('h2'); h.textContent = 'Spoj (' + (S.add ? 'výstupek' : 'drážka') + ')'; box.appendChild(h);
  const vals = { w: S.w, L: S.L, D: S.D, c: S.c }, rows = [['w', 'Šířka mm'], ['L', 'Hloubka mm']].concat(S.D ? [['D', 'Délka mm']] : []).concat(S.add ? [] : [['c', 'Vůle mm']]);
  for (const [k, lab] of rows) { const row = document.createElement('div'); row.className = 'f'; const l = document.createElement('label'); l.textContent = lab; const i = document.createElement('input'); i.type = 'number'; i.step = k === 'c' ? '0.05' : '0.5'; i.min = '0'; i.value = Math.round(vals[k] * 100) / 100;
    i.dataset.k = k; i.oninput = () => { const v = +String(i.value).replace(',', '.'); if (!(v > 0) && k !== 'c') return; vals[k] = Math.max(0, v || 0); live(); }; i.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Enter') { clearTimeout(spojLiveT); go(); } }; row.append(l, i); box.appendChild(row); }
  const b = document.createElement('button'); b.textContent = 'Použít rozměry spoje'; b.style.width = '100%'; box.appendChild(b);
  let busy = false, again = false, pushed = false;
  const tool = () => { const F = { obj: null, n: new THREE.Vector3().fromArray(S.F.n), A: new THREE.Vector3().fromArray(S.F.A), c: new THREE.Vector3().fromArray(S.F.c), wa: S.F.wa, wl: S.F.wl };
    const keep = { ...spojP }; Object.assign(spojP, { type: S.type, c: vals.c, w: vals.w, L: vals.L, D: vals.D }); const r = spojGeo(F, S.add); Object.assign(spojP, keep);
    if (S.add && !r.err) Object.assign(spojP, { w: vals.w, L: vals.L, D: vals.D }); return r; };
  const live = () => { const r = tool(); showPreview(r.g || null, ePrevMat); clearTimeout(spojLiveT); spojLiveT = setTimeout(go, 250); };
  const go = async () => { // přepočet na místě: stejný díl, jen nová geometrie → nic nebliká, výběr i panel zůstanou
    if (busy || grouping) { again = true; return; } const r = tool(); if (r.err) { showPreview(null); return toast(r.err); }
    busy = true; if (!pushed) { push(); pushed = true; }
    try {
      const tmp = makeMesh(JSON.parse(JSON.stringify(ch))), target = worldArrays(tmp); removeMesh(tmp);
      const tl = { pos: r.g.attributes.position.array.slice(), index: null }; r.g.dispose();
      let pos = await csgRun(S.add ? [target, tl] : [target], S.add ? [] : [tl]);
      if (!objs.includes(m)) return;
      pos = csgSanitize(pos, S.add ? [target.pos, tl.pos] : [target.pos]);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const { g: ng, size, center } = normalize(g);
      Object.assign(S, { c: vals.c, w: vals.w, L: vals.L, D: vals.D });
      m.userData.geoId = putGeo(ng.attributes.position.array); m.userData.p0 = center.toArray(); m.userData.spoj = JSON.parse(JSON.stringify(S));
      m.position.copy(center); m.rotation.set(0, 0, 0); m.scale.copy(size); regionCache.clear(); rebuild(m); select([m]);
    } catch (e) { console.error(e); toast('Přepočet spoje se nepovedl'); }
    finally { busy = false; showPreview(null); invalidate(); if (again) { again = false; go(); } }
  };
  b.onclick = go;
}
