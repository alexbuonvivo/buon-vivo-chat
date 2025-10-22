/* bv-chat.plus.js — Buon Vivo chat (verze s obrázky a cenou)
   Použití v Shoptetu (patička):
     <script src="https://TVUJ-PROJEKT.vercel.app/bv-chat.plus.js"></script>

   Data se načítají ze Shoptetu (products.txt):
     /user/documents/upload/products.txt
   Formát položky (minimálně):
     { name, description, url, image?, price?, category?, tags? }
*/
(function () {
  // --- NASTAVENÍ CESTY K DATŮM (Shoptet) ---
  const PRODUCT_JSON_URL = '/user/documents/upload/products.txt';

  const STATE = { products: [], loaded: false };

  // ---- Styl ----
  const css = `
  .bv-chat-btn{position:fixed;right:18px;bottom:18px;z-index:9999;border:none;border-radius:999px;
    padding:12px 16px;font:600 14px/1.2 ui-sans-serif,system-ui,Arial;background:#111;color:#fff;
    box-shadow:0 8px 20px rgba(0,0,0,.18);cursor:pointer}
  .bv-chat-btn:hover{transform:translateY(-1px)}
  .bv-chat-panel{position:fixed;right:18px;bottom:76px;width:360px;max-width:92vw;
    background:#fff;border:1px solid #e5e7eb;border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,.16);
    overflow:hidden;z-index:9999;font:14px/1.5 ui-sans-serif,system-ui,Arial;display:none}
  .bv-chat-header{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:#fafafa;border-bottom:1px solid #eee}
  .bv-chat-title{font-weight:700}
  .bv-chat-close{background:none;border:none;font-size:18px;cursor:pointer;line-height:1}
  .bv-chat-body{max-height:380px;overflow:auto;padding:10px}
  .bv-chat-msg{margin:6px 0}
  .bv-chat-msg .sys{color:#555}
  .bv-chat-msg .you{font-weight:600}
  .bv-chat-input{display:flex;gap:8px;border-top:1px solid #eee;padding:10px}
  .bv-chat-input input{flex:1;padding:9px 10px;border:1px solid #ddd;border-radius:10px}
  .bv-chat-input button{padding:9px 12px;border:none;border-radius:10px;background:#111;color:#fff;cursor:pointer}
  .bv-pill{display:inline-block;margin:4px 0;padding:6px 8px;border-radius:999px;background:#f5f5f5;font-size:12px}
  .bv-list{list-style:none;margin:8px 0 0;padding:0}
  .bv-item{display:flex;gap:10px;align-items:flex-start;border:1px solid #eee;border-radius:12px;padding:8px;margin:8px 0}
  .bv-thumb{width:56px;height:56px;border-radius:8px;object-fit:cover;background:#f6f6f6;border:1px solid #eee;flex:0 0 56px}
  .bv-col{min-width:0;flex:1}
  .bv-name{font-weight:700;margin:0 0 2px 0;line-height:1.3}
  .bv-name a{color:#0b62e3;text-decoration:none}
  .bv-name a:hover{text-decoration:underline}
  .bv-meta{font-size:12px;color:#444;margin:2px 0}
  .bv-desc{font-size:12px;color:#666;margin-top:4px}
  `;
  const styleEl = document.createElement('style'); styleEl.textContent = css; document.head.appendChild(styleEl);

  // ---- UI ----
  const btn = document.createElement('button');
  btn.className = 'bv-chat-btn';
  btn.setAttribute('aria-label','Otevřít chat Buon Vivo');
  btn.textContent = 'Buon Vivo chat';

  const panel = document.createElement('div');
  panel.className = 'bv-chat-panel';
  panel.innerHTML = `
    <div class="bv-chat-header">
      <div class="bv-chat-title">Buon Vivo pomoc</div>
      <button class="bv-chat-close" aria-label="Zavřít">×</button>
    </div>
    <div class="bv-chat-body" id="bv-body">
      <div class="bv-chat-msg sys">👋 Zeptej se na jídlo („dýně“, „hovězí“, „bezlepkové“). Doporučím 3 nejbližší shody.</div>
      <div class="bv-chat-msg sys"><span class="bv-pill">Data</span> Načítám produkty…</div>
    </div>
    <div class="bv-chat-input">
      <input id="bv-input" type="text" placeholder="Např. kuřecí, dýně, bezlepkové…">
      <button id="bv-send">Poslat</button>
    </div>
  `;

  document.addEventListener('DOMContentLoaded', function () {
    document.body.appendChild(btn);
    document.body.appendChild(panel);
  });

  const $ = (sel, root = panel) => root.querySelector(sel);
  const bodyGetter = () => $('#bv-body');
  const inputGetter = () => $('#bv-input');
  const sendGetter = () => $('#bv-send');
  const closeGetter = () => $('.bv-chat-close');

  const toggle = () => {
    const panelEl = panel;
    const open = panelEl.style.display !== 'block';
    panelEl.style.display = open ? 'block' : 'none';
    if (open) inputGetter().focus();
  };
  btn.addEventListener('click', toggle);
  document.addEventListener('click', (e) => {
    if (e.target && e.target.classList && e.target.classList.contains('bv-chat-close')) toggle();
  });

  // ---- Načtení dat (TXT → JSON.parse) ----
  fetch(PRODUCT_JSON_URL, { cache: 'no-store' })
    .then(r => r.ok ? r.text() : Promise.reject(r.status))
    .then(txt => {
      let json = [];
      try { json = JSON.parse(txt); } catch(e) { throw new Error('JSON parse error'); }
      STATE.products = Array.isArray(json) ? json : (json.items || []);
      STATE.loaded = true;
      const body = bodyGetter();
      if (body) {
        body.insertAdjacentHTML('beforeend', `<div class="bv-chat-msg sys">🔎 Načteno ${STATE.products.length} položek.</div>`);
        body.scrollTop = body.scrollHeight;
      }
      console.log('[BV chat] products loaded:', STATE.products.length);
    })
    .catch(err => {
      STATE.loaded = false;
      const body = bodyGetter();
      if (body) {
        body.insertAdjacentHTML('beforeend', `<div class="bv-chat-msg sys">⚠️ Nepodařilo se načíst data (${err}). Ujisti se, že existuje <code>${PRODUCT_JSON_URL}</code>.</div>`);
      }
    });

  // ---- Vyhledávání ----
  function searchProducts(q) {
    if (!STATE.loaded || !STATE.products.length) return [];
    const t = q.toLowerCase().trim();
    const val = (x) => (x || '').toString().toLowerCase();

    function score(item) {
      const name = val(item.name);
      const desc = val(item.description);
      const cats = (item.categories || []).map(val).join(' ');
      const tags = (item.tags || []).map(val).join(' ');
      let s = 0;
      if (name.includes(t)) s += 10;
      if (desc.includes(t)) s += 5;
      if (cats.includes(t)) s += 3;
      if (tags.includes(t)) s += 4;
      if (name.startsWith(t)) s += 6;
      t.split(/\s+/).forEach(w => {
        if (!w) return;
        if (name.includes(w)) s += 2;
        if (desc.includes(w)) s += 1;
        if (tags.includes(w)) s += 2;
      });
      return s;
    }

    return STATE.products
      .map(p => ({ p, s: score(p) }))
      .filter(x => x.s > 0)
      .sort((a,b) => b.s - a.s)
      .slice(0,3)
      .map(x => x.p);
  }

  // ---- Render výsledků (s obrázkem a cenou) ----
  function renderItems(items) {
    const mk = (h) => {
      const img = h.image ? `<img class="bv-thumb" alt="" src="${h.image}">` : `<div class="bv-thumb"></div>`;
      const price = h.price ? `<span class="bv-meta"><strong>${h.price}</strong>${h.category ? ' · ' + h.category : ''}</span>` :
                               (h.category ? `<span class="bv-meta">${h.category}</span>` : '');
      const desc = (h.description || '').replace(/\s+/g,' ').trim().slice(0, 160);
      return `<li class="bv-item">
        ${img}
        <div class="bv-col">
          <p class="bv-name"><a href="${h.url}" target="_blank" rel="nofollow noopener">${h.name}</a></p>
          ${price || ''}
          ${desc ? `<div class="bv-desc">${desc}</div>` : ''}
        </div>
      </li>`;
    };
    return `<ul class="bv-list">${items.map(mk).join('')}</ul>`;
  }

  function sendQuery() {
    const input = inputGetter();
    const body = bodyGetter();
    if (!input || !body) return;
    const q = (input.value || '').trim();
    if (!q) return;
    body.insertAdjacentHTML('beforeend', `<div class="bv-chat-msg you">🗣️ ${q}</div>`);
    input.value = '';

    if (!STATE.loaded) {
      body.insertAdjacentHTML('beforeend', `<div class="bv-chat-msg sys">⏳ Počkej prosím chvilku, načítám produkty…</div>`);
      body.scrollTop = body.scrollHeight;
      return;
    }

    const hits = searchProducts(q);
    if (!hits.length) {
      body.insertAdjacentHTML('beforeend', `<div class="bv-chat-msg sys">Nenalezl jsem nic přesného. Zkus jiná slova (např. „kuřecí“, „hovězí“, „dezert“, „bezlepkové“).</div>`);
    } else {
      body.insertAdjacentHTML('beforeend', renderItems(hits));
    }
    body.scrollTop = body.scrollHeight;
  }

  document.addEventListener('click', (e) => {
    const sendBtn = sendGetter();
    if (e.target === sendBtn) sendQuery();
  });
  document.addEventListener('keydown', (e) => {
    const input = inputGetter();
    if (e.key === 'Enter' && input && document.activeElement === input) sendQuery();
  });
})();