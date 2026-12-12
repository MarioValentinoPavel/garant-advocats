// Garant Advocats · índice de pestañas, capítulos, «¿Qué te ha pasado?» y consulta por correo.
(() => {
  const S = window.SITE, K = window.KIT;
  const { $, $$, T, lang, esc } = K;
  const html = document.documentElement, hero = $('.hero');
  const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  let chosen = null;

  function renderThumb() {
    const lg = lang();
    $('#thumb').innerHTML = S.areas.map((a, i) => `<a href="#t-${a.id}" style="--k:${i}"><span class="tb-n">${ROM[i]}</span><span class="tb-t">${esc(a.t[lg])}</span></a>`).join('');
  }
  function renderChapters() {
    const lg = lang();
    $('#chapters').innerHTML = S.areas.map((a, i) => `<article class="chap" id="t-${a.id}" style="--k:${i}">
      <header><p class="chap-n">${esc(T('art', { n: ROM[i] }))}</p><h3>${esc(a.t[lg])}</h3></header>
      <ol>${a.i.map((it, j) => `<li><span class="art num">${i + 1}.${j + 1}</span><span>${esc(it[lg])}</span></li>`).join('')}</ol></article>`).join('');
  }
  function renderSits() {
    const lg = lang();
    $('#sits').innerHTML = S.sit.map((s, i) => `<label class="sit-c${s.u ? ' is-u' : ''}"><input type="radio" name="sit" value="${i}"${chosen === i ? ' checked' : ''}><span>${esc(s.t[lg])}</span></label>`).join('');
  }
  function renderRes() {
    const lg = lang(), box = $('#res');
    if (chosen == null) { box.innerHTML = `<p class="res-empty">${esc(T('pick'))}</p>`; $('#ask-sit').removeAttribute('data-has'); return; }
    const s = S.sit[chosen], a = S.areas[s.a];
    box.innerHTML = `${s.u ? `<p class="res-u">${esc(T('urgent'))}</p>` : ''}${s.v ? `<p class="res-u">${esc(T('danger'))}</p>` : ''}
      <p class="res-k">${esc(T('resH'))} · ${esc(T('art', { n: ROM[s.a] }))}</p><h3>${esc(a.t[lg])}</h3>
      <p class="res-k res-k2">${esc(T('resDo'))}</p>
      <ul>${a.i.map((it, j) => `<li class="${s.h.includes(j) ? 'hit' : ''}">${esc(it[lg])}</li>`).join('')}</ul>
      <div class="res-btns"><a class="btn btn-blue btn-sm" href="tel:+34872987210"><span class="num">872 98 72 10</span></a><a class="btn btn-line btn-sm" href="#ask">${esc(T('write'))}</a><a class="link" href="#t-${a.id}">${esc(T('see'))}</a></div>`;
    $('#ask-sit').textContent = `${s.t[lg]} · ${a.t[lg]}`; $('#ask-sit').setAttribute('data-has', '');
  }
  $('#sits').addEventListener('change', (e) => {
    if (e.target.name !== 'sit') return;
    chosen = +e.target.value; renderRes();
    if (matchMedia('(max-width: 900px)').matches) $('#res').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  // pestaña activa según el capítulo visible
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    $$('#thumb a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' }) : null;
  const watch = () => { if (io) { io.disconnect(); $$('.chap').forEach((c) => io.observe(c)); } };

  // consulta por correo
  const form = $('#ask'), ok = $('#ask-ok');
  function validate() {
    const n = $('#f-name'), tl = $('#f-tel');
    const nOk = n.value.trim().length >= 2, tOk = (tl.value.match(/\d/g) || []).length >= 9;
    n.setAttribute('aria-invalid', String(!nOk)); $('#e-name').hidden = nOk;
    tl.setAttribute('aria-invalid', String(!tOk)); $('#e-tel').hidden = tOk;
    if (!nOk) n.focus(); else if (!tOk) tl.focus();
    return nOk && tOk;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) { ok.textContent = T('fix'); return; }
    const lg = lang(), s = chosen != null ? S.sit[chosen] : null;
    const lines = [T('hi'), ''];
    if (s) lines.push(`${T('lSit')}: ${s.t[lg]} (${S.areas[s.a].t[lg]})`);
    lines.push(`${T('lName')}: ${$('#f-name').value.trim()}`, `${T('lTel')}: ${$('#f-tel').value.trim()}`);
    const m = $('#f-msg').value.trim(); if (m) lines.push('', m);
    lines.push('', T('bye'));
    location.href = `mailto:${S.email}?subject=${encodeURIComponent(T('subj') + (s ? ' · ' + s.t[lg] : ''))}&body=${encodeURIComponent(lines.join('\n'))}`;
    ok.textContent = T('opened');
  });
  $$('#f-name, #f-tel').forEach((f) => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') validate(); }));

  let went = false, first = true;
  const go = () => { if (!went && hero) { went = true; hero.classList.add('go'); } };
  document.addEventListener('langchange', () => {
    renderThumb(); renderChapters(); renderSits(); renderRes(); watch(); ok.textContent = '';
    if (first) { first = false; const f = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(); Promise.race([f, new Promise((r) => setTimeout(r, 1000))]).then(go); }
  });
  if (!html.classList.contains('anim')) go();
})();
