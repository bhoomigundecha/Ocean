"use client";

import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: number;
  changeType?: 'increase' | 'decrease';
  icon: LucideIcon;
  trend?: number[];
  onClick?: () => void;
  className?: string;
}

export default function KPICard({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  trend,
  onClick,
  className,
}: KPICardProps) {
  const isClickable = !!onClick;

  return (
    <motion.div
      whileHover={isClickable ? { y: -4, boxShadow: "0 8px 32px rgba(0, 0, 0, 0.35)" } : {}}
      onClick={onClick}
      className={cn(
        "bg-card border border-border rounded p-6 shadow-soft transition-all duration-300",
        isClickable && "cursor-pointer hover:border-primary/50",
        className
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p className="text-text-secondary text-sm font-medium mb-1">{title}</p>
          <p className="text-text-primary text-3xl font-bold">{value}</p>
        </div>
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-6 h-6 text-primary" />
        </div>
      </div>

      {change !== undefined && (
        <div className="flex items-center gap-2">
          {changeType === 'increase' ? (
            <TrendingUp className="w-4 h-4 text-success" />
          ) : (
            <TrendingDown className="w-4 h-4 text-danger" />
          )}
          <span
            className={cn(
              "text-sm font-medium",
              changeType === 'increase' ? 'text-success' : 'text-danger'
            )}
          >
            {change > 0 ? '+' : ''}{change}%
          </span>
          <span className="text-text-secondary text-sm">vs last week</span>
        </div>
      )}

      {trend && trend.length > 0 && (
        <div className="mt-4 flex items-end gap-1 h-8">
          {trend.map((value, index) => (
            <div
              key={index}
              className="flex-1 bg-primary/20 rounded-t transition-all hover:bg-primary/40"
              style={{ height: `${(value / Math.max(...trend)) * 100}%` }}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}
