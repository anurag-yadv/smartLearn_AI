import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs';
import { dark } from '@clerk/themes';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import VoiceAssistant from './_components/VoiceAssistant';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata = {
  title: {
    default: 'SmartLearn AI — Generate. Learn. Master.',
    template: '%s | SmartLearn AI',
  },
  description: 'Build AI-curated full courses from a single prompt. Get video lessons, transcriptions, study notes, and MCQs — all generated in seconds.',
  applicationName: 'SmartLearn AI',
  manifest: '/manifest.json',
  keywords: ['SmartLearn AI', 'AI course generator', 'online learning', 'AI tutor', 'adaptive quiz', 'study notes'],
  openGraph: {
    title: 'SmartLearn AI — Generate. Learn. Master.',
    description: 'Build AI-curated full courses from a single prompt with video lessons, AI tutoring, study notes, and adaptive quizzes.',
    siteName: 'SmartLearn AI',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SmartLearn AI — Generate. Learn. Master.',
    description: 'Build AI-curated full courses from a single prompt with video lessons, AI tutoring, study notes, and adaptive quizzes.',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'SmartLearn AI',
  },
};

export const viewport = {
  themeColor: '#060612',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider appearance={{
      baseTheme: dark
    }}>
      <html lang="en" data-scroll-behavior="smooth">
        <body className={`${geistSans.variable} ${geistMono.variable} antialiased`} suppressHydrationWarning>
          {children}
          <VoiceAssistant />
        </body>
      </html>
    </ClerkProvider>
  );
}