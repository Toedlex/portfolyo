/* ==========================================================================
   ans — Grafik Tasarımcı Portfolyo Script Dosyası
   Görseller: images/ klasöründe
   MP4, GIF ve diğer medya dosyaları: others/ klasöründe
   ========================================================================== */

const $ = (s, c=document) => c.querySelector(s), $$ = (s, c=document) => [...c.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const icon = n => `<svg><use href="#i-${n}"/></svg>`;

function toast(msg){ const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); }

/* ---------- tema ---------- */
const root = document.documentElement, themeBtn = $('#theme');
let savedTheme = null; try { savedTheme = localStorage.getItem('theme'); } catch(e){}
function setTheme(t){ root.dataset.theme = t; themeBtn.innerHTML = icon(t === 'dark' ? 'sun' : 'moon'); try{localStorage.setItem('theme',t)}catch(e){} }
setTheme(savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
themeBtn.onclick = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');

/* ---------- mobil menü ---------- */
$('#burger').onclick = () => $('#links').classList.toggle('open');
$$('#links a').forEach(a => a.addEventListener('click', () => $('#links').classList.remove('open')));

/* ---------- fotoğraf kutusu (sadece görüntüleme) ---------- */
const isVideoFile = s => /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(String(s || ''));

function photo(src, cls, label){
  const d = document.createElement('div');
  d.className = 'photo ' + (cls || '');
  if (isVideoFile(src)) {
    d.innerHTML = `<video playsinline muted loop autoplay preload="metadata" aria-label="${esc(label || 'Video')}"></video><div class="ph">${icon('img')}<b>${esc(label || 'Video')}</b><small>${esc(src || 'Yol belirtilmemiş')}</small></div>`;
    const vid = $('video', d);
    vid.onloadeddata = () => d.classList.add('has');
    vid.onerror = () => d.classList.remove('has');
    if (src) vid.src = src;
    return d;
  }
  d.innerHTML = `<img alt="${esc(label)}"><div class="ph">${icon('img')}<b>${esc(label || 'Görsel')}</b><small>${esc(src || 'Yol belirtilmemiş')}</small></div>`;
  const img = $('img', d);
  img.onload = () => d.classList.add('has');
  img.onerror = () => d.classList.remove('has');
  if (src) img.src = src;
  d.addEventListener('click', e => {
    if (!d.classList.contains('has') || d.dataset.nolb) return;
    e.preventDefault(); e.stopPropagation();
    $('#lb img').src = img.src; $('#lb').classList.add('open');
  });
  return d;
}
$('#lb').onclick = () => $('#lb').classList.remove('open');
addEventListener('keydown', e => { if(e.key === 'Escape') $('#lb').classList.remove('open'); });

/* ---------- ayarları uygula ---------- */
$('#profile-slot').appendChild(photo(SITE.profile, 'portrait', 'Profil fotoğrafı'));
$('#lnk-mail').href = 'mailto:' + SITE.email;
$('#lnk-behance').href = SITE.social.behance;
$('#lnk-insta').href = SITE.social.instagram;
if (SITE.grid === false) root.dataset.grid = 'off';
const HERO = SITE.hero || {};
$('#hero-greeting').textContent = HERO.greeting || '';
$('#hero-title').textContent = HERO.title || 'Portfolyo';
$('#hero-lead').textContent = HERO.lead || '';
$('#hero-meta').textContent = HERO.meta || '';

/* ---------- beğeni ---------- */
function getLikes(){ try { return JSON.parse(localStorage.getItem('likes') || '[]'); } catch(e){ return []; } }
function setLikes(a){ try { localStorage.setItem('likes', JSON.stringify(a)); } catch(e){} }
const isLiked = id => getLikes().includes(id);
const likeCount = p => (p.likes || 0) + (isLiked(p.id) ? 1 : 0);
function toggleLike(id){
  const a = getLikes(), i = a.indexOf(id);
  i > -1 ? a.splice(i, 1) : a.push(id);
  setLikes(a);
}

/* ---------- proje kartları ---------- */
function card(p){
  const a = document.createElement('a');
  a.className = 'work'; a.href = '#/proje/' + p.id; a.dataset.c = p.category;
  const ph = photo(p.cover, p.ratio || 'r-sq', 'Kapak fotoğrafı');
  ph.dataset.nolb = '1';
  a.appendChild(ph);
  a.insertAdjacentHTML('beforeend', `<span class="view">${icon('eye')} Projeyi incele</span>
    <div class="info"><div><h3>${esc(p.title)}</h3><small>${esc(p.categoryName)}</small></div>
    <span class="likes ${isLiked(p.id) ? 'on' : ''}">${icon('heart')} ${likeCount(p)}</span></div>`);
  return a;
}
function renderGrid(){
  const g = $('#works-grid'); g.innerHTML = '';
  SITE.projects.forEach(p => g.appendChild(card(p)));
  const f = $('.filter.active');
  if (f) applyFilter(f.dataset.f);
}
function applyFilter(f){
  $$('.work', $('#works-grid')).forEach(el => el.classList.toggle('hide', f !== 'all' && el.dataset.c !== f));
}
$$('.filter').forEach(btn => btn.addEventListener('click', () => {
  $$('.filter').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  applyFilter(btn.dataset.f);
}));
renderGrid();

/* ---------- proje sayfası ---------- */
function renderProject(p){
  const idx = SITE.projects.indexOf(p), n = SITE.projects.length;
  const prev = SITE.projects[(idx - 1 + n) % n], next = SITE.projects[(idx + 1) % n];
  const view = $('#project-view');
  view.innerHTML = `
  <div class="container pv">
    <div class="pv-top">
      <a class="btn sm" href="#works">${icon('left')} Tüm çalışmalar</a>
      <div class="pv-actions">
        <button class="btn sm" id="pv-share">${icon('link')} Bağlantıyı kopyala</button>
        <button class="btn sm like-top ${isLiked(p.id) ? 'on' : ''}" style="${isLiked(p.id) ? 'color:var(--accent);border-color:var(--accent)' : ''}">${icon('heart')} <span class="lc">${likeCount(p)}</span></button>
      </div>
    </div>

    <div class="pv-head">
      <span class="cat">${esc(p.categoryName)}</span>
      <h1 class="serif">${esc(p.title)}</h1>
      <p>${esc(p.summary)}</p>
    </div>

    <div class="meta">
      <div><small>Yıl</small><b>${esc(p.year)}</b></div>
      <div><small>Müşteri</small><b>${esc(p.client)}</b></div>
      <div><small>Rol</small><b>${esc(p.role)}</b></div>
      <div><small>Araçlar</small><b>${esc((p.tools || []).join(', '))}</b></div>
    </div>

    <div class="pv-canvas" id="canvas"></div>

    <div class="pv-end">
      <button class="like-big ${isLiked(p.id) ? 'on' : ''}">${icon('heart')} <span class="lt">${isLiked(p.id) ? 'Beğendin' : 'Projeyi beğen'}</span> · <span class="lc">${likeCount(p)}</span></button>
      <div class="tags">${(p.tags || []).map(t => `<span>${esc(t)}</span>`).join('')}</div>
    </div>

    <div class="creator">
      <div class="who"><div class="avatar-s" id="av">AS</div><div><b>ans</b><br><small style="color:var(--muted)">Grafik Tasarımcı</small></div></div>
      <a class="btn primary sm" href="mailto:${esc(SITE.email)}?subject=${encodeURIComponent(p.title + ' hakkında')}">${icon('mail')} Benimle çalış</a>
    </div>

    <div class="pv-nav">
      <a class="btn sm" href="#/proje/${esc(prev.id)}">${icon('left')} ${esc(prev.title)}</a>
      <a class="btn sm" href="#/proje/${esc(next.id)}">${esc(next.title)} ${icon('right')}</a>
    </div>

    <div class="more"><h2 class="serif">Diğer projeler</h2><div class="more-grid" id="more"></div></div>
  </div>`;

  /* içerik blokları */
  const canvas = $('#canvas', view);
  (p.blocks || []).forEach(b => {
    if (b.type === 'text'){
      const d = document.createElement('div'); d.className = 'pv-text';
      d.innerHTML = `${b.title ? `<h3 class="serif">${esc(b.title)}</h3>` : ''}<p>${esc(b.text)}</p>`;
      canvas.appendChild(d);
    } else if (b.type === 'grid'){
      const g = document.createElement('div'); g.className = 'pv-grid';
      (b.images || []).forEach(src => g.appendChild(photo(src, b.ratio || 'r-sq', 'Proje görseli')));
      canvas.appendChild(g);
    } else if (b.type === 'image'){
      const f = document.createElement('figure');
      f.appendChild(photo(b.src, b.ratio || 'r-wide', 'Proje görseli'));
      if (b.caption) f.insertAdjacentHTML('beforeend', `<figcaption>${esc(b.caption)}</figcaption>`);
      canvas.appendChild(f);
    }
  });
  if (p.colors && p.colors.length){
    const c = document.createElement('div'); c.className = 'pv-colors';
    c.innerHTML = p.colors.map(h => `<span style="background:${esc(h)}" data-hex="${esc(h)}">${esc(h)}</span>`).join('');
    $$('span', c).forEach(s => s.onclick = () => { try{navigator.clipboard.writeText(s.dataset.hex)}catch(e){} toast(s.dataset.hex + ' kopyalandı'); });
    canvas.appendChild(c);
  }

  /* profil küçük avatar */
  const av = $('#av', view);
  const aimg = new Image();
  aimg.onload = () => { av.textContent = ''; aimg.alt = ''; av.appendChild(aimg); };
  aimg.src = SITE.profile;

  /* diğer projeler */
  const more = $('#more', view);
  SITE.projects.filter(x => x !== p).slice(0, 3).forEach(x => more.appendChild(card(x)));

  /* etkileşim */
  $('#pv-share', view).onclick = () => { try{navigator.clipboard.writeText(location.href)}catch(e){} toast('Proje bağlantısı kopyalandı'); };
  const refresh = () => {
    const on = isLiked(p.id);
    $$('.lc', view).forEach(el => el.textContent = likeCount(p));
    $('.like-big', view).classList.toggle('on', on);
    $('.lt', view).textContent = on ? 'Beğendin' : 'Projeyi beğen';
    const t = $('.like-top', view);
    t.classList.toggle('on', on);
    t.style.cssText = on ? 'color:var(--accent);border-color:var(--accent)' : '';
  };
  $('.like-big', view).onclick = () => { toggleLike(p.id); refresh(); renderGrid(); };
  $('.like-top', view).onclick = () => { toggleLike(p.id); refresh(); renderGrid(); };

  document.title = p.title + ' — ans';
}

/* ---------- yönlendirme ---------- */
const homeView = $('#home-view'), projView = $('#project-view');
function route(){
  const m = location.hash.match(/^#\/proje\/(.+)$/);
  const p = m && SITE.projects.find(x => x.id === decodeURIComponent(m[1]));
  if (p){
    renderProject(p);
    homeView.hidden = true; projView.hidden = false;
    $('#links').classList.remove('open');
    scrollTo({top:0, behavior:'instant'});
    return;
  }
  const wasProject = !projView.hidden;
  projView.hidden = true; homeView.hidden = false;
  document.title = 'ans — Grafik Tasarımcı';
  if (wasProject) renderGrid();
  const h = location.hash;
  let target = null;
  if (h.length > 1 && !h.startsWith('#/')) { try { target = $(h); } catch(e){} }
  if (target) setTimeout(() => target.scrollIntoView(), 30);
  else if (wasProject) scrollTo({top:0, behavior:'instant'});
}
addEventListener('hashchange', route);
route();

/* ---------- çizim alanı (hero) ----------
   Masaüstü: fare hero üzerinde gezerken boyar, renk her 260px'de bir sıradakine geçer.
   Dokunmatik: kaydırmayı bozmamak için fırça kendi kendine gezer, ~5 sn sonra solar. */
(function(){
  const hero = $('#home'), cv = $('#paint'), ctx = cv.getContext('2d');
  const clearBtn = $('#paint-clear'), hint = $('#paint-hint');
  const cfg = SITE.paint || {};
  const colors = (cfg.colors && cfg.colors.length) ? cfg.colors : ['#e4572e','#f59e0b','#17bebb','#2e4057','#a609f0'];
  const ratio = cfg.size || 0.05;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const STEP = 260;
  let W = 0, H = 0, dpr = 1;
  hint.textContent = cfg.hint || '';

  const brush = () => Math.max(46, Math.min(120, W * ratio));
  const style = () => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };

  function size(){
    const r = hero.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nd = Math.min(devicePixelRatio || 1, 2);
    if (r.width === W && r.height === H && nd === dpr) return;
    let snap = null;
    if (W && cv.width){
      snap = document.createElement('canvas'); snap.width = cv.width; snap.height = cv.height;
      snap.getContext('2d').drawImage(cv, 0, 0);
    }
    W = r.width; H = r.height; dpr = nd;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (snap){ ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(snap, 0, 0); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    style();
  }
  new ResizeObserver(size).observe(hero);
  size();

  /* --- masaüstü: basılı tutarak boyama (bas = başlat, bırak = durdur) --- */
  if (!touch){
    let last = null, dist = 0, drawing = false;
    const pos = e => { const r = hero.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; };
    const color = () => colors[Math.floor(dist / STEP) % colors.length];
    const painted = () => { clearBtn.hidden = false; hint.classList.add('gone'); };
    const stop = () => { drawing = false; last = null; };

    hero.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('a,button')) return;
      drawing = true; last = pos(e);
      ctx.fillStyle = color();
      ctx.beginPath(); ctx.arc(last.x, last.y, brush() / 2, 0, Math.PI * 2); ctx.fill();
      painted();
    });
    hero.addEventListener('pointermove', e => {
      if (!drawing) return;
      if (!(e.buttons & 1)) return stop();          // düğme hero dışında bırakıldıysa dur
      const c = pos(e);
      if (!last){ last = c; return; }
      const d = Math.hypot(c.x - last.x, c.y - last.y);
      if (d < 2) return;
      dist += d;
      ctx.strokeStyle = color(); ctx.lineWidth = brush();
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(c.x, c.y); ctx.stroke();
      last = c;
    });
    hero.addEventListener('pointerleave', () => { last = null; });
    addEventListener('pointerup', stop);
    addEventListener('pointercancel', stop);
    clearBtn.addEventListener('click', () => {
      ctx.clearRect(0, 0, W, H);
      stop(); dist = 0;
      clearBtn.hidden = true; hint.classList.remove('gone');
    });
    return;
  }

  /* --- dokunmatik: kendi kendine gezen fırça --- */
  if (reduce) return;
  const pts = [];
  let ang = Math.random() * Math.PI * 2, x = 0, y = 0, travelled = 0, target = null, tTimer = 0, raf = 0, ready = false;
  hero.addEventListener('pointerdown', e => {
    const r = hero.getBoundingClientRect();
    target = {x: e.clientX - r.left, y: e.clientY - r.top};
    clearTimeout(tTimer); tTimer = setTimeout(() => target = null, 1600);
  }, {passive:true});

  function turnToward(tx, ty, k){
    let diff = Math.atan2(ty - y, tx - x) - ang;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ang += diff * k;
  }
  function frame(ts){
    raf = requestAnimationFrame(frame);
    if (!W) return;
    if (!ready){ x = W * .3; y = H * .5; ready = true; }
    ang += Math.sin(ts / 650) * .045;
    if (target) turnToward(target.x, target.y, .06);
    const m = 40;
    if (x < m || x > W - m || y < m || y > H - m) turnToward(W / 2, H / 2, .08);
    const v = 2.6;
    x += Math.cos(ang) * v; y += Math.sin(ang) * v; travelled += v;
    pts.push({x, y, t: ts, c: travelled});
    while (pts.length && ts - pts[0].t > 5000) pts.shift();
    ctx.clearRect(0, 0, W, H);
    const base = brush();
    for (let i = 1; i < pts.length; i++){
      const a = pts[i - 1], b = pts[i], age = (ts - b.t) / 5000;
      const grow = Math.min(1, (i / pts.length) * 4 + .15);
      ctx.strokeStyle = colors[Math.floor(b.c / STEP) % colors.length];
      ctx.lineWidth = Math.max(1, base * (1 - age) * grow);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  new IntersectionObserver(es => {
    if (es[0].isIntersecting && !document.hidden){ if (!raf) raf = requestAnimationFrame(frame); }
    else { cancelAnimationFrame(raf); raf = 0; }
  }).observe(hero);
})();

/* ---------- scroll ---------- */
const links = $$('#links a'), sections = links.map(a => $(a.getAttribute('href')));
addEventListener('scroll', () => {
  const h = document.documentElement;
  $('#progress').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
  $('#top').classList.toggle('show', h.scrollTop > 600);
  if (homeView.hidden) return;
  let idx = 0;
  sections.forEach((s, i) => { if(s.getBoundingClientRect().top < 140) idx = i; });
  links.forEach((a, i) => a.classList.toggle('active', i === idx));
}, {passive:true});
$('#top').onclick = () => scrollTo({top:0, behavior:'smooth'});

const glow = $('#glow');
addEventListener('pointermove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; }, {passive:true});

/* ---------- reveal, sayaç, çubuklar ---------- */
function countUp(el){
  const target = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), dur = 1400;
  (function step(t){
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suf;
    if(p < 1) requestAnimationFrame(step);
  })(t0);
}
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if(!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(countUp);
    $$('[data-w]', e.target).forEach(b => b.style.width = b.dataset.w + '%');
    io.unobserve(e.target);
  });
}, {threshold:.15});
$$('.reveal').forEach(el => io.observe(el));

/* ---------- renk kopyala ---------- */
$$('.swatch').forEach(s => s.addEventListener('click', () => {
  try { navigator.clipboard.writeText(s.dataset.hex); } catch(e){}
  toast(s.dataset.hex + ' kopyalandı');
}));

/* ---------- form ---------- */
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const subject = encodeURIComponent('Portfolyo mesajı — ' + $('#name').value);
  const body = encodeURIComponent($('#msg').value + '\n\n' + $('#name').value + ' (' + $('#email').value + ')');
  location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
  toast('Teşekkürler! E-posta uygulaman açılıyor');
  e.target.reset();
});

$('#year').textContent = new Date().getFullYear();
/* Akıllı İletişim Modülü */
(function initSmartContact() {
  const container = document.getElementById("smart-contact");
  if (!container || typeof SITE === "undefined") return;

  const contactCfg = SITE.contact || {};
  const isAvailable = contactCfg.available !== false;
  const statusText = isAvailable
    ? (contactCfg.statusOpen || "Yeni projelere açık")
    : (contactCfg.statusClosed || "Şu an sınırlı müsait");

  const topics = Array.isArray(contactCfg.topics) && contactCfg.topics.length
    ? contactCfg.topics
    : ["Logo & Marka", "Afiş", "Ambalaj", "Sosyal Medya"];

  const timelines = Array.isArray(contactCfg.timelines) && contactCfg.timelines.length
    ? contactCfg.timelines
    : ["Acil", "Bu ay", "Esnek"];

  const email = SITE.email || "";
  const state = {
    selectedTopics: [topics[0]].filter(Boolean),
    selectedTimeline: timelines[1] || timelines[0] || "",
    note: ""
  };

  function buildBriefText() {
    const parts = ["Merhaba"];
    if (state.selectedTopics.length) {
      parts.push(`${state.selectedTopics.join(", ")} konusunda görüşmek istiyorum`);
    } else {
      parts.push("bir proje hakkında görüşmek istiyorum");
    }
    let msg = `${parts.join(", ")}.`;
    if (state.selectedTimeline) {
      msg += ` Tahmini zaman: ${state.selectedTimeline}.`;
    }
    if (state.note.trim()) {
      msg += ` Not: ${state.note.trim()}`;
    }
    return msg;
  }

  function buildMailtoHref() {
    const subject = state.selectedTopics.length
      ? `Proje Talebi — ${state.selectedTopics.join(", ")}`
      : "Proje Talebi — Portfolyo";
    const body = buildBriefText();
    return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function notify(msg) {
    if (typeof window.showToast === "function") {
      window.showToast(msg);
      return;
    }
    const existing = document.querySelector(".sc-toast-fallback");
    if (existing) existing.remove();
    const el = document.createElement("div");
    el.className = "sc-toast-fallback";
    el.textContent = msg;
    el.style.cssText =
      "position:fixed;bottom:20px;right:20px;z-index:9999;padding:10px 14px;border-radius:10px;background:#111;color:#fff;font-size:.85rem;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.25)";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2400);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => notify(successMsg)).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    notify(successMsg);
  }

  container.innerHTML = `
    <div class="sc-head">
      <h2 class="sc-title">Hızlı İletişim & Brief Taslağı</h2>
      <span class="sc-status ${isAvailable ? "" : "is-closed"}">${statusText}</span>
    </div>

    <div class="sc-group">
      <span class="sc-label">İlgilendiğin iş türü (birden fazla seçebilirsin)</span>
      <div class="sc-chips" id="sc-topics">
        ${topics.map((t) => {
          const active = state.selectedTopics.includes(t);
          return `<button type="button" class="sc-chip ${active ? "is-active" : ""}" data-topic="${t.replace(/"/g, "&quot;")}">${t}</button>`;
        }).join("")}
      </div>
    </div>

    <div class="sc-group">
      <span class="sc-label">Tahmini zaman</span>
      <div class="sc-chips" id="sc-timelines">
        ${timelines.map((tl) => {
          const active = state.selectedTimeline === tl;
          return `<button type="button" class="sc-chip ${active ? "is-active" : ""}" data-timeline="${tl.replace(/"/g, "&quot;")}">${tl}</button>`;
        }).join("")}
      </div>
    </div>

    <div class="sc-group">
      <label class="sc-label" for="sc-note">Kısa not (isteğe bağlı)</label>
      <input type="text" id="sc-note" class="sc-input" placeholder="Örn: Yeni marka kimliği ve lansman afişi lazım">
    </div>

    <div class="sc-group" style="margin-bottom:0">
      <label class="sc-label" for="sc-preview">Hazır mesaj taslağı</label>
      <textarea id="sc-preview" class="sc-preview" readonly></textarea>
    </div>

    <div class="sc-actions">
      <a id="sc-mailto" class="sc-btn primary" href="#">Mail İstemcisinde Aç</a>
      <button type="button" id="sc-copy-draft" class="sc-btn">Taslağı Kopyala</button>
      ${email ? `<button type="button" id="sc-copy-email" class="sc-email-copy" title="E-postayı kopyala">${email}</button>` : ""}
    </div>
  `;

  const previewEl = container.querySelector("#sc-preview");
  const mailtoEl = container.querySelector("#sc-mailto");
  const noteEl = container.querySelector("#sc-note");

  function syncDraft() {
    previewEl.value = buildBriefText();
    if (email) {
      mailtoEl.href = buildMailtoHref();
    } else {
      mailtoEl.removeAttribute("href");
    }
  }

  container.querySelectorAll("[data-topic]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.topic;
      const idx = state.selectedTopics.indexOf(val);
      if (idx >= 0) {
        state.selectedTopics.splice(idx, 1);
      } else {
        state.selectedTopics.push(val);
      }
      btn.classList.toggle("is-active");
      syncDraft();
    });
  });

  container.querySelectorAll("[data-timeline]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.timeline;
      state.selectedTimeline = state.selectedTimeline === val ? "" : val;
      container.querySelectorAll("[data-timeline]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.timeline === state.selectedTimeline);
      });
      syncDraft();
    });
  });

  noteEl.addEventListener("input", () => {
    state.note = noteEl.value;
    syncDraft();
  });

  container.querySelector("#sc-copy-draft").addEventListener("click", () => {
    copyText(buildBriefText(), "Brief taslağı panoya kopyalandı");
  });

  const copyEmailBtn = container.querySelector("#sc-copy-email");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", () => {
      copyText(email, "E-posta adresi kopyalandı");
    });
  }

  syncDraft();
})();