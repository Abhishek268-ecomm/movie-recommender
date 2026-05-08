import type { Metadata } from 'next';
import './globals.css';
import { Inter } from 'next/font/google';
import AIChat from '@/components/AIChat';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CineMatch AI | Smart Movie Recommendations',
  description: 'Discover movies tailored to your taste with AI-powered content filtering.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <main className="min-h-screen">
          {children}
          <AIChat />
        </main>
      </body>
    </html>
  );
}