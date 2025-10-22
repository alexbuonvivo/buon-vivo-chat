/* bv-chat.js — Buon Vivo mini chat pro Shoptet / Vercel
   - Vložit do webu: <script src="https://TVŮJ-PROJEKT.vercel.app/bv-chat.js"></script>
   - Data: https://TVŮJ-PROJEKT.vercel.app/products.json  (lze změnit níže)
*/
(function () {
  const PRODUCT_JSON_URL = '/user/documents/upload/products.txt'; // pokud chceš jinou cestu, změň
  const STATE = { products: [], loaded: false };

  // ---- Styl ----
  const css = `
  .bv-chat-btn{position:fixed;right:18px;bottom:18px;z-index:9999;border:none;border-radius:999px;
    padding:12px 16px;font:600 14px/1.2 ui-sans-serif,system-ui,Arial;background:#111;color:#fff;
    box-shadow:0 8px 20px rgba(0,0,0,.18);cursor:pointer}
  .bv-chat-btn:hover{transform:translateY(-1px)}
  .bv-chat-panel{position:fixed;right:18px;bottom:76px;width:320px;max-width:90vw;
    background:#fff;border:1px solid #e5e7eb;border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,.16);
    overflow:hidden;z-index:9999;font:14px/1.45 ui-sans-serif,system-ui,Arial;display:none}
  .bv-chat-header{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:#fafafa;border-bottom:1px solid #eee}
  .bv-chat-title{font-weight:700}
  .bv-chat-close{background:none;border:none;font-size:18px;cursor:pointer;line-height:1}
  .bv-chat-body{max-height:320px;overflow:auto;padding:10px}
  .bv-chat-msg{margin:6px 0}
  .bv-chat-msg .sys{color:#555}
  .bv-chat-msg .you{font-weight:600}
  .bv-chat-input{display:flex;gap:8px;border-top:1px solid #eee;padding:10px}
  .bv-chat-input input{flex:1;padding:9px 10px;border:1px solid #ddd;border-radius:10px}
  .bv-chat-input button{padding:9px 12px;border:none;border-radius:10px;background:#111;color:#fff;cursor:pointer}
  .bv-pill{display:inline-block;margin:4px 0;padding:6px 8px;border-radius:999px;background:#f5f5f5;font-size:12px}
  .bv-list{list-style:none;margin:8px 0 0;padding:0}
  .bv-list li{margin:6px 0}
  .bv-list a{color:#0b62e3;text-decoration:none}
  .bv-list a:hover{text-decoration:underline}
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
      <input id="bv-input" type="text" placeholder="Např. kuřecí, dýně, mix…">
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

  // ---- Načtení dat ----
  fetch(PRODUCT_JSON_URL, { cache: 'no-store' })
    .then(r => r.ok ? r.text() : Promise.reject(r.status))
    .then(txt => { const json = JSON.parse(txt);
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
    const score = (item) => {
      const name = (item.name || '').toLowerCase();
      const desc = (item.description || '').toLowerCase();
      let s = 0;
      if (name.includes(t)) s += 10;
      if (desc.includes(t)) s += 4;
      if (name.startsWith(t)) s += 6;
      t.split(/\\s+/).forEach(w => {
        if (w && name.includes(w)) s += 2;
        if (w && desc.includes(w)) s += 1;
      });
      return s;
    };
    return STATE.products
      .map(p => ({ p, s: score(p) }))
      .filter(x => x.s > 0)
      .sort((a,b) => b.s - a.s)
      .slice(0,3)
      .map(x => x.p);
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
      body.insertAdjacentHTML('beforeend', `<div class="bv-chat-msg sys">Nenalezl jsem nic přesného. Zkus jiná klíčová slova (např. „kuřecí“, „hovězí“, „dýně“).</div>`);
    } else {
      const items = hits.map(h => {
        const d = (h.description || '').replace(/\\s+/g,' ').trim();
        return `<li><a href="${h.url}" target="_blank" rel="nofollow noopener">${h.name}</a><div style="font-size:12px;color:#555">${d}</div></li>`;
      }).join('');
      body.insertAdjacentHTML('beforeend', `<div class="bv-chat-msg sys">Doporučuji:</div><ul class="bv-list">${items}</ul>`);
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