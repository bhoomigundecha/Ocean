"use client";

import { motion } from 'framer-motion';
import { getTrustColor } from '@/lib/utils';

interface TrustGaugeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export default function TrustGauge({ score, size = 'md', showLabel = true }: TrustGaugeProps) {
  const sizes = {
    sm: { width: 120, strokeWidth: 8, fontSize: '1.5rem' },
    md: { width: 160, strokeWidth: 10, fontSize: '2rem' },
    lg: { width: 200, strokeWidth: 12, fontSize: '2.5rem' },
  };

  const { width, strokeWidth, fontSize } = sizes[size];
  const radius = (width - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = getTrustColor(score);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width, height: width }}>
        <svg width={width} height={width} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={width / 2}
            cy={width / 2}
            r={radius}
            stroke="#2A3447"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* Progress circle */}
          <motion.circle
            cx={width / 2}
            cy={width / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: "easeInOut" }}
            style={{
              filter: `drop-shadow(0 0 8px ${color}40)`,
            }}
          />
        </svg>
        {/* Score text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: "spring" }}
              className="font-bold text-text-primary"
              style={{ fontSize }}
            >
              {score}
            </motion.div>
            <div className="text-xs text-text-secondary font-medium">TRUST</div>
          </div>
        </div>
      </div>
      {showLabel && (
        <div className="text-center">
          <div className="text-sm font-medium" style={{ color }}>
            {score >= 90 ? 'Excellent' : score >= 70 ? 'Good' : score >= 50 ? 'Fair' : 'Poor'}
          </div>
        </div>
      )}
    </div>
  );
}
