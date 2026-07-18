"use client";

import { motion } from 'framer-motion';
import { CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

const events = [
  {
    id: '1',
    type: 'success',
    title: 'Sarah Chen logged in successfully',
    description: 'MacBook Pro · San Francisco, CA · Trust: 92',
    timestamp: new Date('2026-07-18T09:30:00'),
  },
  {
    id: '2',
    type: 'warning',
    title: 'David Kim requested production access',
    description: 'Deploy to Production · Approval pending',
    timestamp: new Date('2026-07-18T09:15:00'),
  },
  {
    id: '3',
    type: 'success',
    title: 'James Wilson updated trust policy',
    description: 'Modified VPN connection weight to 20',
    timestamp: new Date('2026-07-18T08:45:00'),
  },
  {
    id: '4',
    type: 'error',
    title: 'Login attempt blocked',
    description: 'Unknown User · Moscow, Russia · Trust: 35',
    timestamp: new Date('2026-07-18T03:20:00'),
  },
  {
    id: '5',
    type: 'success',
    title: 'Maria Garcia accessed analytics',
    description: 'Analytics Dashboard · New York, NY · Trust: 88',
    timestamp: new Date('2026-07-18T07:45:00'),
  },
];

const iconMap = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertCircle,
  info: Clock,
};

const colorMap = {
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#4F8CFF',
};

export default function RecentEventsTimeline() {
  return (
    <div className="space-y-4">
      {events.map((event, index) => {
        const Icon = iconMap[event.type as keyof typeof iconMap];
        const color = colorMap[event.type as keyof typeof colorMap];

        return (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex gap-4 group"
          >
            {/* Timeline dot */}
            <div className="flex flex-col items-center">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${color}20` }}
              >
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
              {index < events.length - 1 && (
                <div className="w-0.5 h-full bg-border mt-2" />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 pb-6">
              <div className="bg-card border border-border rounded-lg p-4 group-hover:border-primary/50 transition-all">
                <div className="flex items-start justify-between mb-1">
                  <h4 className="text-sm font-medium text-text-primary">{event.title}</h4>
                  <span className="text-xs text-text-secondary">
                    {formatRelativeTime(event.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-text-secondary">{event.description}</p>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
