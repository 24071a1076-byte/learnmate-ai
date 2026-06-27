'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  LogOut,
  Search,
  Command,
  GraduationCap,
  User,
} from 'lucide-react';

const navItems = [
  { label: 'Home', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Documents', href: '/documents', icon: FileText },
  { label: 'Chat', href: '/chat', icon: MessageSquare },
];

export function Navigation() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [showProfile, setShowProfile] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        className={cn(
          'fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 transition-all duration-500',
          scrolled && 'py-3'
        )}
      >
        <div className={cn(
          'absolute inset-0 transition-all duration-500',
          scrolled ? 'bg-[#0A0A0F]/80 backdrop-blur-xl border-b border-white/[0.04]' : 'bg-transparent'
        )} />

        <div className="relative flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
            <GraduationCap size={16} className="text-white" />
          </div>
          <span className="text-sm font-semibold text-white tracking-tight">LearnMate</span>
        </div>

        <nav className="relative hidden md:flex items-center gap-1 rounded-2xl glass px-2 py-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-300',
                  isActive ? 'text-white' : 'text-[#8B8B9E] hover:text-white'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-xl bg-white/[0.08] border border-white/[0.08]"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <item.icon size={15} />
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="relative flex items-center gap-3">
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-white/[0.08] text-white/70 hover:text-white transition-colors"
          >
            <User size={15} />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {showProfile && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60]"
              onClick={() => setShowProfile(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="fixed top-16 right-6 z-[70] w-64 rounded-2xl glass p-4 shadow-2xl shadow-black/40"
            >
              {user && (
                <div className="mb-3 pb-3 border-b border-white/[0.06]">
                  <p className="text-sm font-medium text-white">{user.name}</p>
                  <p className="text-xs text-[#5C5C6F] mt-0.5">{user.email}</p>
                </div>
              )}
              <button
                onClick={() => { logout(); setShowProfile(false); }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#8B8B9E] hover:bg-red-500/10 hover:text-red-400 transition-all"
              >
                <LogOut size={15} />
                Sign out
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex md:hidden items-center justify-around px-6 py-3 glass border-t border-white/[0.04]">
        {navItems.map((item) => {
          const isActive = pathname === item.href ||
            (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 px-4 py-1 rounded-xl transition-all',
                isActive ? 'text-indigo-400' : 'text-[#5C5C6F]'
              )}
            >
              <item.icon size={20} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
