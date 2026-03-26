import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FVPL/FVOCI 순장부가액 관리 - COSMAX',
  description: '매도가능금융자산 순장부가액 추적 관리 도구',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="dark" suppressHydrationWarning>
      <body className="bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
