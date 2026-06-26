import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { QueryProvider } from '@/components/query-provider'
import { AlertDialogProvider } from '@/components/providers/alert-dialog-provider'
import './globals.css'

const geist = Geist({ subsets: ["latin"] });
const geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'InfluBee Admin Dashboard',
  description: 'Admin dashboard for managing users and financial operations',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-content', // Android Chrome
  viewportFit: 'cover', // iOS notch
};
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body 
        className={`${geist.className} font-sans antialiased dark bg-background text-foreground`}
        suppressHydrationWarning
      >
        <QueryProvider>
          <AlertDialogProvider>
            {children}
          </AlertDialogProvider>
        </QueryProvider>
        <Analytics />
      </body>
    </html>
  )
}
