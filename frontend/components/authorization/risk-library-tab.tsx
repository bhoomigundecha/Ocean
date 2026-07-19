"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save } from 'lucide-react';
import Button from '@/components/ui/button';
import { getRiskColor } from '@/lib/utils';

interface ActionRisk {
  id: string;
  action: string;
  category: string;
  riskLevel: number;
}

export default function RiskLibraryTab() {
  const [actions, setActions] = useState<ActionRisk[]>([
    { id: '1', action: 'login', category: 'Authentication', riskLevel: 20 },
    { id: '2', action: 'deploy:production', category: 'Deployment', riskLevel: 95 },
    { id: '3', action: 'secrets:read', category: 'Secrets', riskLevel: 80 },
    { id: '4', action: 'policy:write', category: 'Policies', riskLevel: 90 },
    { id: '5', action: 'users:read', category: 'Users', riskLevel: 30 },
    { id: '6', action: 'users:write', category: 'Users', riskLevel: 70 },
    { id: '7', action: 'analytics:read', category: 'Analytics', riskLevel: 15 },
    { id: '8', action: 'infra:write', category: 'Infrastructure', riskLevel: 85 },
  ]);

  const updateRisk = (id: string, level: number) => {
    setActions(prev => prev.map(a => a.id === id ? { ...a, riskLevel: level } : a));
  };

  const getRiskLabel = (level: number) => {
    if (level >= 80) return 'Critical';
    if (level >= 60) return 'High';
    if (level >= 30) return 'Medium';
    return 'Low';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary">
          Define risk levels for different actions in your system
        </p>
        <Button variant="primary">
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <div className="space-y-4">
        {actions.map((action, index) => (
          <motion.div
            key={action.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-card border border-border rounded-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-lg font-semibold text-text-primary">{action.action}</h3>
                  <span className="text-sm px-2 py-1 bg-background rounded text-text-secondary">
                    {action.category}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div
                  className="text-2xl font-bold mb-1"
                  style={{ color: getRiskColor(getRiskLabel(action.riskLevel).toLowerCase()) }}
                >
                  {action.riskLevel}
                </div>
                <div
                  className="text-sm font-medium"
                  style={{ color: getRiskColor(getRiskLabel(action.riskLevel).toLowerCase()) }}
                >
                  {getRiskLabel(action.riskLevel)}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <input
                type="range"
                min="0"
                max="100"
                value={action.riskLevel}
                onChange={(e) => updateRisk(action.id, parseInt(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, 
                    #22C55E 0%, #22C55E 30%, 
                    #F59E0B 30%, #F59E0B 60%,
                    #EF4444 60%, #EF4444 80%,
                    #DC2626 80%, #DC2626 100%)`,
                }}
              />
              <div className="flex justify-between text-xs text-text-secondary">
                <span>Low</span>
                <span>Medium</span>
                <span>High</span>
                <span>Critical</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
