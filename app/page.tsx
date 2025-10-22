export default function Home() {
  return (
    <main style={{ padding: 24, fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Arial' }}>
      <h1>Buon Vivo Chat – testovací stránka</h1>
      <p>Tento projekt hostí <code>bv-chat.js</code> a <code>products.json</code>. Na libovolný web jej připojíš skriptem:</p>
      <pre>&lt;script src="https://TVŮJ-PROJEKT.vercel.app/bv-chat.js"&gt;&lt;/script&gt;</pre>
      {/* Vložíme chat i na tuto ukázkovou stránku: */}
      <script src="/bv-chat.js"></script>
    </main>
  );
}
