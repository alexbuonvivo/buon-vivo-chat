export const metadata = {
  title: "Buon Vivo Chat",
  description: "Lightweight product chat widget hosted on Vercel",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
