import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import React from 'react';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Course Cohort Signal — Optimize learner retention, identify risks, and generate reports',
  description: 'Course Cohort Signal is a micro-SaaS product designed for cohort course operators to combat rising acquisition costs by optimizing learner retention. It provides a focused dashboard that transforms basic engagement data into actionable insights, helping identify stalled learners, weak lessons, and refund-risk cohorts proactively.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-zinc-50 antialiased`}>
        {/* Demo Mode Banner */}
        <div className="fixed top-0 left-0 right-0 z-50 bg-zinc-900 text-zinc-100 text-xs px-4 py-2 flex justify-between items-center">
          <span className="font-medium">⚡ Demo Mode — Course Cohort Signal · Built with NEXUS OS</span>
          <Link href="/dashboard" className="text-zinc-300 hover:text-white transition-colors duration-200">
            Open Dashboard →
          </Link>
        </div>
        <div className="pt-9"> {/* Offset for the fixed banner */}
          {children}
        </div>
      </body>
    </html>
  );
}