"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Shield,
  Key,
  Users,
  FileText,
  BarChart3,
  Code,
  Settings,
  CircuitBoard,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import Button from '@/components/ui/button';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Trust Policy', href: '/trust-policy', icon: Shield },
  { name: 'Access Center', href: '/access-center', icon: Key },
  { name: 'Users', href: '/users', icon: Users },
  { name: 'Audit', href: '/audit', icon: FileText },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'SDK', href: '/sdk', icon: Code },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 h-screen bg-sidebar border-r border-border flex flex-col fixed left-0 top-0">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-border">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center group-hover:shadow-glow transition-all">
            <CircuitBoard className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-text-primary">Ocean Bank</h1>
            <p className="text-xs text-text-secondary">Trust Platform</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <motion.div
                whileHover={{ x: 4 }}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer",
                  isActive
                    ? "bg-primary text-white shadow-glow"
                    : "text-text-secondary hover:text-text-primary hover:bg-card"
                )}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-border">
        <UserProfile />
      </div>
    </div>
  );
}


function UserProfile() {
  const { username, logout } = useAuth();
  
  const initials = username
    ? username.split('@')[0].split('.').map(n => n[0].toUpperCase()).join('')
    : 'U';

  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/60 rounded-full flex items-center justify-center">
        <span className="text-sm font-bold text-white">{initials}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary truncate">
          {username ? username.split('@')[0] : 'User'}
        </p>
        <p className="text-xs text-text-secondary truncate">{username || 'user@company.com'}</p>
      </div>
      <Button variant="ghost" size="sm" onClick={logout} className="p-2">
        <LogOut className="w-4 h-4" />
      </Button>
    </div>
  );
}
