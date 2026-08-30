import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import AppShell from '@/components/layout/AppShell';

export const metadata: Metadata = {
  title: 'CampusAttend — Student Attendance & Leave Management Portal',
  description:
    'Clean, production-ready Student & Faculty Advisor Attendance & Leave Management Portal built with Next.js, Tailwind CSS, TypeScript, and Axios.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-brand-50 text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-950 antialiased">
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
