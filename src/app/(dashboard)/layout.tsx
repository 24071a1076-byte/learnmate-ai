'use client';

import { ReactNode } from 'react';
import { Navigation } from '@/components/layout/Navigation';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0A0A0F]">
      <Navigation />
      <main className="pt-20 pb-24 md:pb-8">{children}</main>
    </div>
  );
}
