"use client";

import { cn } from '@/lib/utils';
import { HTMLAttributes } from 'react';

interface BadgeProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'primary';
  size?: 'sm' | 'md' | 'lg';
}

export default function Badge({ className, variant = 'default', size = 'md', children, ...props }: BadgeProps) {
  const variants = {
    default: "bg-card border-border text-text-secondary",
    success: "bg-success/10 border-success/30 text-success",
    warning: "bg-warning/10 border-warning/30 text-warning",
    danger: "bg-danger/10 border-danger/30 text-danger",
    primary: "bg-primary/10 border-primary/30 text-primary",
  };
  
  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-sm",
    lg: "px-3 py-1.5 text-base",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center border rounded-full font-medium",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function TrustBadge({ score, className }: { score: number; className?: string }) {
  const getVariant = (score: number) => {
    if (score >= 90) return 'success';
    if (score >= 70) return 'primary';
    if (score >= 50) return 'warning';
    return 'danger';
  };

  return (
    <Badge variant={getVariant(score)} className={className}>
      Trust: {score}
    </Badge>
  );
}

export function RiskBadge({ level, className }: { level: string; className?: string }) {
  const getVariant = (level: string) => {
    switch (level.toLowerCase()) {
      case 'low': return 'success';
      case 'medium': return 'warning';
      case 'high': return 'danger';
      case 'critical': return 'danger';
      default: return 'default';
    }
  };

  return (
    <Badge variant={getVariant(level)} className={className}>
      {level}
    </Badge>
  );
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const getVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active': return 'success';
      case 'pending': return 'warning';
      case 'inactive': return 'default';
      case 'denied':
      case 'revoked':
      case 'expired':
        return 'danger';
      case 'approved': return 'success';
      default: return 'default';
    }
  };

  return (
    <Badge variant={getVariant(status)} className={cn("capitalize", className)}>
      {status}
    </Badge>
  );
}
