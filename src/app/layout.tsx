import type { Metadata } from 'next';
import { SanadApp } from '@/components/SanadApp';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sanad — Assistant juridique pour le droit algérien',
  description:
    'Votre assistant juridique pour le droit algérien. Sanad lit le Journal officiel pour vous, vérifie vos contrats et rédige vos documents conformes.',
  icons: {
    icon: '/assets/sanad-logo.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" dir="ltr" data-scroll-behavior="smooth" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Poppins:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full bg-white text-[#1E293B] flex flex-col">
        {/* The shell lives in the layout so state survives route changes. */}
        <SanadApp>{children}</SanadApp>
      </body>
    </html>
  );
}
