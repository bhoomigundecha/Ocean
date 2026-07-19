"use client";

import { User } from '@/types';
import Drawer from '@/components/ui/drawer';
import { TrustBadge, StatusBadge } from '@/components/ui/badge';
import { formatRelativeTime } from '@/lib/utils';
import TrustGauge from '@/components/charts/trust-gauge';
import {
  User as UserIcon,
  Smartphone,
  MapPin,
  Key,
  Activity,
  Shield,
  Clock,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface TrustPassportDrawerProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function TrustPassportDrawer({ user, isOpen, onClose }: TrustPassportDrawerProps) {
  if (!user) return null;

  const sections = [
    {
      id: 'identity',
      icon: UserIcon,
      title: 'Identity',
      content: (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/60 rounded-full flex items-center justify-center">
              <span className="text-xl font-bold text-white">
                {user.name.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-text-primary">{user.name}</h3>
              <p className="text-text-secondary">{user.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-background rounded-lg p-3">
              <p className="text-xs text-text-secondary mb-1">Department</p>
              <p className="text-sm font-medium text-text-primary">{user.department}</p>
            </div>
            <div className="bg-background rounded-lg p-3">
              <p className="text-xs text-text-secondary mb-1">Role</p>
              <p className="text-sm font-medium text-text-primary">{user.role}</p>
            </div>
            <div className="bg-background rounded-lg p-3">
              <p className="text-xs text-text-secondary mb-1">Status</p>
              <StatusBadge status={user.status} />
            </div>
            <div className="bg-background rounded-lg p-3">
              <p className="text-xs text-text-secondary mb-1">Last Login</p>
              <p className="text-sm font-medium text-text-primary">
                {user.lastLogin ? formatRelativeTime(user.lastLogin) : 'Never'}
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'trust',
      icon: Shield,
      title: 'Trust Profile',
      content: (
        <div className="space-y-6">
          <div className="flex justify-center">
            <TrustGauge score={user.trustScore} size="lg" showLabel />
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-text-primary">Trust Breakdown</h4>
            {[
              { name: 'Trusted Device', value: 25, color: '#22C55E' },
              { name: 'Known Location', value: 15, color: '#22C55E' },
              { name: 'VPN Connection', value: 20, color: '#22C55E' },
              { name: 'Business Hours', value: 10, color: '#22C55E' },
              { name: 'Normal Behavior', value: 22, color: '#22C55E' },
            ].map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">{item.name}</span>
                <span className="font-medium" style={{ color: item.color }}>
                  +{item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'devices',
      icon: Smartphone,
      title: 'Devices',
      content: (
        <div className="space-y-3">
          {user.devices.length > 0 ? (
            user.devices.map((device) => (
              <div key={device.id} className="bg-background border border-border rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-medium text-text-primary">{device.name}</h4>
                    <p className="text-xs text-text-secondary">{device.os}</p>
                  </div>
                  <StatusBadge status={device.trusted ? 'active' : 'inactive'} />
                </div>
                <div className="text-xs text-text-secondary space-y-1">
                  <p>Browser: {device.browser}</p>
                  <p>Last seen: {formatRelativeTime(device.lastSeen)}</p>
                  <p>Location: {device.location}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-text-secondary text-center py-8">No devices registered</p>
          )}
        </div>
      ),
    },
    {
      id: 'privileges',
      icon: Key,
      title: 'Privileges',
      content: (
        <div className="space-y-2">
          {user.privileges.length > 0 ? (
            user.privileges.map((priv) => (
              <div key={priv} className="bg-background border border-border rounded-lg p-3 flex items-center justify-between">
                <span className="text-sm text-text-primary">{priv}</span>
                <span className="text-xs text-success">Active</span>
              </div>
            ))
          ) : (
            <p className="text-sm text-text-secondary text-center py-8">No privileges assigned</p>
          )}
        </div>
      ),
    },
    {
      id: 'timeline',
      icon: Clock,
      title: 'Recent Activity',
      content: (
        <div className="space-y-3">
          {[
            { action: 'Logged in', time: new Date(), success: true },
            { action: 'Accessed dashboard', time: new Date(Date.now() - 300000), success: true },
            { action: 'Requested privilege', time: new Date(Date.now() - 900000), success: true },
            { action: 'Modified settings', time: new Date(Date.now() - 1800000), success: true },
          ].map((event, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <div className={`w-2 h-2 rounded-full mt-2 ${event.success ? 'bg-success' : 'bg-danger'}`} />
              <div className="flex-1">
                <p className="text-sm text-text-primary">{event.action}</p>
                <p className="text-xs text-text-secondary">{formatRelativeTime(event.time)}</p>
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Trust Passport" size="xl">
      <div className="space-y-8">
        {sections.map((section, index) => (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <section.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary">{section.title}</h3>
            </div>
            {section.content}
          </motion.div>
        ))}
      </div>
    </Drawer>
  );
}
