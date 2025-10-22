# Buon Vivo Chat (Next.js on Vercel)

Jednoduchý projekt, který hostuje `bv-chat.js` a `products.json`.
Můžeš ho připojit do Shoptetu (nebo jakékoliv stránky) takto:

```html
<script src="https://TVŮJ-PROJEKT.vercel.app/bv-chat.js"></script>
```

## Nasazení
1. Vytvoř nový GitHub repozitář (např. `buon-vivo-chat`).
2. Nahraj sem obsah tohoto projektu.
3. Ve Vercelu zvol "New Project" a napoj repozitář.
4. Po deploy bude k dispozici:
   - `https://TVŮJ-PROJEKT.vercel.app/bv-chat.js`
   - `https://TVŮJ-PROJEKT.vercel.app/products.json`
5. Tyto adresy pak můžeš použít ve svém Shoptet e-shopu.

## Lokální vývoj
```bash
npm i
npm run dev
# otevři http://localhost:3000
```

## Úpravy
- `public/bv-chat.js` — chat widget
- `public/products.json` — data pro vyhledávání
- `app/page.tsx` — testovací stránka
