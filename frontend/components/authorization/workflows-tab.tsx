"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, ChevronRight, Edit, Trash2 } from 'lucide-react';
import Button from '@/components/ui/button';
import Badge from '@/components/ui/badge';

interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: string[];
  timeout: number;
  autoApprove: boolean;
}

export default function WorkflowsTab() {
  const [workflows] = useState<Workflow[]>([
    {
      id: '1',
      name: 'Production Deployment Approval',
      description: 'Three-tier approval for production deployments',
      steps: ['Developer', 'Team Lead', 'Security Team', 'Execute'],
      timeout: 3600,
      autoApprove: false,
    },
    {
      id: '2',
      name: 'Secrets Access Approval',
      description: 'Two-tier approval for accessing production secrets',
      steps: ['Team Lead', 'Security Team', 'Execute'],
      timeout: 1800,
      autoApprove: false,
    },
    {
      id: '3',
      name: 'Policy Modification Approval',
      description: 'Security team approval for trust policy changes',
      steps: ['Security Team', 'Execute'],
      timeout: 7200,
      autoApprove: false,
    },
  ]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary">
          Define approval workflows for privileged operations
        </p>
        <Button variant="primary">
          <Plus className="w-4 h-4 mr-2" />
          Create Workflow
        </Button>
      </div>

      <div className="space-y-6">
        {workflows.map((workflow, index) => (
          <motion.div
            key={workflow.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-text-primary mb-1">{workflow.name}</h3>
                <p className="text-sm text-text-secondary">{workflow.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Trash2 className="w-4 h-4 text-danger" />
                </Button>
              </div>
            </div>

            {/* Workflow Visual */}
            <div className="bg-background rounded-lg p-4">
              <div className="flex items-center justify-between overflow-x-auto">
                {workflow.steps.map((step, stepIndex) => (
                  <div key={stepIndex} className="flex items-center">
                    <div className="flex flex-col items-center min-w-[100px]">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                          stepIndex === workflow.steps.length - 1
                            ? 'bg-success'
                            : 'bg-primary'
                        }`}
                      >
                        {stepIndex + 1}
                      </div>
                      <span className="text-xs text-text-secondary mt-2 text-center">
                        {step}
                      </span>
                    </div>
                    {stepIndex < workflow.steps.length - 1 && (
                      <ChevronRight className="w-6 h-6 text-text-secondary mx-2" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Workflow Settings */}
            <div className="mt-4 flex items-center gap-4 text-sm">
              <div>
                <span className="text-text-secondary">Timeout: </span>
                <Badge variant="default">{workflow.timeout / 60} minutes</Badge>
              </div>
              <div>
                <span className="text-text-secondary">Auto-approve: </span>
                <Badge variant={workflow.autoApprove ? 'success' : 'danger'}>
                  {workflow.autoApprove ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
