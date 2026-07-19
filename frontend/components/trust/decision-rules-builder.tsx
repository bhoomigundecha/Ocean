"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Plus, Edit, Trash2 } from 'lucide-react';
import InfoCard from '@/components/cards/info-card';
import Button from '@/components/ui/button';
import Badge from '@/components/ui/badge';

interface DecisionRule {
  id: string;
  minScore: number;
  maxScore?: number;
  action: string;
  color: string;
  order: number;
}

export default function DecisionRulesBuilder() {
  const [rules, setRules] = useState<DecisionRule[]>([
    { id: '1', minScore: 90, action: 'Instant Login', color: '#22C55E', order: 1 },
    { id: '2', minScore: 70, maxScore: 89, action: 'Passkey Required', color: '#4F8CFF', order: 2 },
    { id: '3', minScore: 50, maxScore: 69, action: 'Passkey + Biometrics', color: '#F59E0B', order: 3 },
    { id: '4', minScore: 0, maxScore: 49, action: 'Access Denied', color: '#EF4444', order: 4 },
  ]);

  return (
    <InfoCard
      title="Decision Rules"
      actions={
        <Button variant="ghost" size="sm">
          <Plus className="w-4 h-4 mr-1" />
          Add Rule
        </Button>
      }
    >
      <div className="space-y-3">
        {rules.map((rule, index) => (
          <motion.div
            key={rule.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-background border border-border rounded-lg p-4 hover:border-primary/50 transition-all group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                {/* Visual Indicator */}
                <div
                  className="w-1 h-12 rounded-full"
                  style={{ backgroundColor: rule.color }}
                />

                {/* Rule Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-text-secondary">
                      Trust Score:
                    </span>
                    <Badge variant="primary" size="sm">
                      {rule.minScore}
                      {rule.maxScore ? ` - ${rule.maxScore}` : '+'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <ChevronRight className="w-4 h-4 text-text-secondary" />
                    <span
                      className="font-semibold text-base"
                      style={{ color: rule.color }}
                    >
                      {rule.action}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="sm">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Trash2 className="w-4 h-4 text-danger" />
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Visual Flow */}
      <div className="mt-6 pt-6 border-t border-border">
        <h4 className="text-sm font-semibold text-text-primary mb-4">Decision Flow</h4>
        <div className="flex items-center justify-between">
          {rules.map((rule, index) => (
            <div key={rule.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-sm text-center leading-tight p-2"
                  style={{ backgroundColor: rule.color }}
                >
                  {rule.minScore}
                  {rule.maxScore ? `-${rule.maxScore}` : '+'}
                </div>
                <span className="text-xs text-text-secondary mt-2 text-center max-w-[80px]">
                  {rule.action}
                </span>
              </div>
              {index < rules.length - 1 && (
                <ChevronRight className="w-6 h-6 text-text-secondary mx-2" />
              )}
            </div>
          ))}
        </div>
      </div>
    </InfoCard>
  );
}
