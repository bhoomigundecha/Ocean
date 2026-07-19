"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2 } from 'lucide-react';
import Button from '@/components/ui/button';
import Badge from '@/components/ui/badge';

interface Exclusion {
  id: string;
  type: 'permanent' | 'conditional' | 'time-based' | 'ai-based';
  description: string;
  user: string;
  privilege: string;
  reason: string;
}

export default function ExclusionsTab() {
  const [exclusions] = useState<Exclusion[]>([
    {
      id: '1',
      type: 'permanent',
      description: 'Permanent exclusion from production deployment',
      user: 'John Doe',
      privilege: 'Deploy to Production',
      reason: 'Policy violation - unauthorized access attempt',
    },
    {
      id: '2',
      type: 'time-based',
      description: 'Temporary exclusion until security review',
      user: 'Jane Smith',
      privilege: 'Access Secrets',
      reason: 'Pending security clearance renewal',
    },
    {
      id: '3',
      type: 'conditional',
      description: 'Excluded when trust score below 80',
      user: 'All Users',
      privilege: 'Modify Trust Policies',
      reason: 'High-risk operation requires elevated trust',
    },
  ]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'permanent': return 'danger';
      case 'time-based': return 'warning';
      case 'conditional': return 'primary';
      case 'ai-based': return 'success';
      default: return 'default';
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary">
          Define exceptions to privilege assignments
        </p>
        <Button variant="primary">
          <Plus className="w-4 h-4 mr-2" />
          Add Exclusion
        </Button>
      </div>

      <div className="space-y-4">
        {exclusions.map((exclusion, index) => (
          <motion.div
            key={exclusion.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-all group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant={getTypeColor(exclusion.type)} className="capitalize">
                    {exclusion.type.replace('-', ' ')}
                  </Badge>
                  <h3 className="text-lg font-semibold text-text-primary">
                    {exclusion.description}
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-text-secondary">User: </span>
                    <span className="text-text-primary font-medium">{exclusion.user}</span>
                  </div>
                  <div>
                    <span className="text-text-secondary">Privilege: </span>
                    <span className="text-text-primary font-medium">{exclusion.privilege}</span>
                  </div>
                  <div>
                    <span className="text-text-secondary">Reason: </span>
                    <span className="text-text-primary font-medium">{exclusion.reason}</span>
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 className="w-4 h-4 text-danger" />
              </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
