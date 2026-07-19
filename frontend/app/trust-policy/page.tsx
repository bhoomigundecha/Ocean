"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  Plus,
  Edit,
  Trash2,
  Save,
  Calculator,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/dashboard-layout';
import PageHeader from '@/components/layout/page-header';
import InfoCard from '@/components/cards/info-card';
import Button from '@/components/ui/button';
import Table from '@/components/ui/table';
import Badge from '@/components/ui/badge';
import { mockTrustParameters } from '@/lib/mock-data';
import { TrustParameter } from '@/types';
import TrustSimulator from '@/components/trust/trust-simulator';
import DecisionRulesBuilder from '@/components/trust/decision-rules-builder';

export default function TrustPolicyPage() {
  const [parameters, setParameters] = useState<TrustParameter[]>(mockTrustParameters);
  const [editingId, setEditingId] = useState<string | null>(null);

  const toggleParameter = (id: string) => {
    setParameters(prev =>
      prev.map(p => p.id === id ? { ...p, enabled: !p.enabled } : p)
    );
  };

  const updateWeight = (id: string, weight: number) => {
    setParameters(prev =>
      prev.map(p => p.id === id ? { ...p, weight } : p)
    );
  };

  const deleteParameter = (id: string) => {
    setParameters(prev => prev.filter(p => p.id !== id));
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      device: '#4F8CFF',
      network: '#22C55E',
      behavior: '#F59E0B',
      location: '#EF4444',
      time: '#A855F7',
    };
    return colors[category] || '#94A3B8';
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Trust Policy Studio"
        description="Define how trust is calculated and make authorization decisions"
        breadcrumbs={[{ label: 'Trust Policy' }]}
        actions={
          <>
            <Button variant="secondary" size="md">
              <Save className="w-4 h-4 mr-2" />
              Save Policy
            </Button>
            <Button variant="primary" size="md">
              <Plus className="w-4 h-4 mr-2" />
              Add Parameter
            </Button>
          </>
        }
      />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded p-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-text-secondary text-sm">Active Parameters</p>
              <p className="text-2xl font-bold text-text-primary">
                {parameters.filter(p => p.enabled).length}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded p-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
              <Calculator className="w-5 h-5 text-success" />
            </div>
            <div>
              <p className="text-text-secondary text-sm">Total Weight</p>
              <p className="text-2xl font-bold text-text-primary">
                {parameters.filter(p => p.enabled).reduce((sum, p) => sum + p.weight, 0)}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card border border-border rounded p-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-warning" />
            </div>
            <div>
              <p className="text-text-secondary text-sm">Decision Rules</p>
              <p className="text-2xl font-bold text-text-primary">4</p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Parameters Table */}
        <div className="lg:col-span-2 space-y-6">
          <InfoCard title="Trust Parameters">
            <div className="space-y-4">
              {parameters.map((param, index) => (
                <motion.div
                  key={param.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`bg-background border border-border rounded-lg p-4 ${
                    !param.enabled && 'opacity-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      {/* Toggle */}
                      <button
                        onClick={() => toggleParameter(param.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          param.enabled ? 'bg-primary' : 'bg-border'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            param.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-text-primary">{param.name}</h4>
                          <Badge
                            variant={param.impact === 'positive' ? 'success' : 'danger'}
                            size="sm"
                          >
                            {param.impact === 'positive' ? '+' : '-'}{param.weight}
                          </Badge>
                          <div
                            className="px-2 py-0.5 rounded text-xs font-medium"
                            style={{
                              backgroundColor: `${getCategoryColor(param.category)}20`,
                              color: getCategoryColor(param.category),
                            }}
                          >
                            {param.category}
                          </div>
                        </div>
                        <p className="text-sm text-text-secondary">{param.description}</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingId(param.id)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteParameter(param.id)}
                      >
                        <Trash2 className="w-4 h-4 text-danger" />
                      </Button>
                    </div>
                  </div>

                  {/* Weight Slider */}
                  {param.enabled && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm text-text-secondary">Weight</label>
                        <span className="text-sm font-medium text-text-primary">
                          {param.weight}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={param.weight}
                        onChange={(e) => updateWeight(param.id, parseInt(e.target.value))}
                        className="w-full h-2 bg-border rounded-lg appearance-none cursor-pointer slider"
                        style={{
                          background: `linear-gradient(to right, ${
                            param.impact === 'positive' ? '#22C55E' : '#EF4444'
                          } 0%, ${
                            param.impact === 'positive' ? '#22C55E' : '#EF4444'
                          } ${param.weight}%, #2A3447 ${param.weight}%, #2A3447 100%)`,
                        }}
                      />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </InfoCard>

          {/* Decision Rules Builder */}
          <DecisionRulesBuilder />
        </div>

        {/* Right: Trust Simulator */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <TrustSimulator parameters={parameters} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
