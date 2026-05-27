import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chalk UI — AI-Powered Learning Engine',
  description: 'Experience concepts explained on a dynamic, AI-powered digital blackboard. Visual, cinematic, beautiful.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body style={{ margin: 0, padding: 0, background: '#0a1a0f' }}>
        {children}
      </body>
    </html>
  );
}
