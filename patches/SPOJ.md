# Nástroj Spoj (rybina / kolíky) – MUSÍ být v každé nové verzi

Při sestavování každé další verze Zeus CAD zachovej nástroj **Spoj**. Kód je v `patches/spoj.js` (přidat na konec `app.js`).

Napojení do `app.js`:
1. `TOOL_INFO` – přidat řádek:
   `spoj: ['Spoj na stěnu', 'Najeď na stěnu – kde je materiál, zezelená, klikni. Pak Výstupek na jeden díl a Drážka na druhý'],`
2. Oba seznamy `['fill', 'fillet', 'chamfer', 'inner', 'grow', 'markcut', 'notch']` (v `setEditTool` a u `.onclick`) doplnit o `'spoj'`.
3. V `editHover` hned za `const reg = faceRegion(hit.object, hit.faceIndex), m2 = mouse2(e);`:
   `if (editTool === 'spoj') { const F = spojFrame(hit.object, reg, hit.point); if (!F) { showLines(null); return; } showLines(reg.outline.map(x => [x.u.clone().addScaledVector(reg.normal, 0.05), x.v.clone().addScaledVector(reg.normal, 0.05)])); eHover = { kind: 'spoj', obj: hit.object, F }; return; }`
4. V `editClick` před řádek `if (editTool === 'push') { if (h.kind === 'hole')`:
   `if (h.kind === 'spoj') { eHover = null; showLines(null); return spojStart(h); }`

Napojení do `index.html` – před `<button id="t_markcut"`:
`<button id="t_spoj" title="Spoj na stěnu – rybina nebo kolíky: výstupek na jeden díl, drážka s vůlí na druhý"><i class="ti ti-puzzle"></i><span>Spoj</span></button>`
5. V `cancelPending()` hned za `ePop.style.display = 'none';` přidat:
   `Object.assign(ePop.style, { right: '', bottom: '', transform: '' });`
   (okénko Spoje se ukazuje vpravo dole a ostatní nástroje ho pak musí mít zase u kurzoru)
