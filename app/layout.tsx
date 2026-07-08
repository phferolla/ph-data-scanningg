import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'pH Data Scanning — Diagnóstico de Confiabilidade Industrial',
  description: 'Importe dados de manutenção (SAP PM e similares) e receba o diagnóstico de confiabilidade da sua máquina.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-void text-ink-primary min-h-screen">{children}</body>
    </html>
  );
}
