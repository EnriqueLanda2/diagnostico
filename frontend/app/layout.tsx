import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="bg-stone-600">
      <body>{children}</body>
    </html>
  );
}
