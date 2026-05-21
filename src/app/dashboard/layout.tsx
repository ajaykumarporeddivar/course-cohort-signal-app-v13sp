'use client';

import { AppSidebar } from '@/components/layout';
import { UploadCloud, LayoutDashboard, FileText, Settings } from 'lucide-react';
import React from 'react';

// Define navigation items based on the project manifest and feature cards
const navItems = [
  { icon: <UploadCloud size={16} />, label: 'Learner Signals', href: '/dashboard/learner-signals' },
  { icon: <LayoutDashboard size={16} />, label: 'Cohort Dashboard', href: '/dashboard/cohort-dashboard' },
  { icon: <FileText size={16} />, label: 'Retention Reports', href: '/dashboard/retention-reports' },
  { icon: <Settings size={16} />, label: 'Settings', href: '/dashboard/settings' },
];

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen bg-zinc-50">
      <AppSidebar items={navItems} projectName="Course Cohort Signal" />
      <div className="flex-1 ml-64 flex flex-col min-h-full">
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}