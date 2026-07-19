"use client";

import { useState } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';
import Table from '@/components/ui/table';
import { RiskBadge, TrustBadge } from '@/components/ui/badge';
import { mockPrivileges } from '@/lib/mock-data';
import { Privilege } from '@/types';
import { formatDuration } from '@/lib/utils';

export default function PrivilegesTab() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRisk, setFilterRisk] = useState<string>('all');

  const filteredPrivileges = mockPrivileges.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRisk = filterRisk === 'all' || p.riskLevel === filterRisk;
    return matchesSearch && matchesRisk;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary">
          Define fine-grained access privileges and their requirements
        </p>
        <Button variant="primary">
          <Plus className="w-4 h-4 mr-2" />
          Create Privilege
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
          <Input
            placeholder="Search privileges..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={filterRisk}
          onChange={(e) => setFilterRisk(e.target.value)}
          className="bg-card border border-border rounded px-4 py-2 text-text-primary focus:outline-none focus:border-primary"
        >
          <option value="all">All Risk Levels</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table
          columns={[
            {
              key: 'name',
              header: 'Privilege',
              render: (priv) => (
                <div>
                  <div className="font-medium text-text-primary">{priv.name}</div>
                  <div className="text-xs text-text-secondary">{priv.description}</div>
                </div>
              ),
            },
            {
              key: 'resource',
              header: 'Resource',
              render: (priv) => (
                <div>
                  <div className="text-sm text-text-primary">{priv.resource}</div>
                  <div className="text-xs text-text-secondary">{priv.action}</div>
                </div>
              ),
            },
            {
              key: 'riskLevel',
              header: 'Risk',
              render: (priv) => <RiskBadge level={priv.riskLevel} />,
            },
            {
              key: 'minTrustScore',
              header: 'Min Trust',
              render: (priv) => <TrustBadge score={priv.minTrustScore} />,
            },
            {
              key: 'jitDuration',
              header: 'JIT Duration',
              render: (priv) => (
                <span className="text-sm text-text-primary">
                  {priv.jitDuration ? formatDuration(priv.jitDuration) : 'N/A'}
                </span>
              ),
            },
            {
              key: 'flags',
              header: 'Flags',
              render: (priv) => (
                <div className="flex flex-wrap gap-1">
                  {priv.requiresApproval && (
                    <span className="px-2 py-0.5 bg-warning/10 text-warning text-xs rounded">
                      Approval
                    </span>
                  )}
                  {priv.monitoring && (
                    <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded">
                      Monitored
                    </span>
                  )}
                  {priv.autoRevoke && (
                    <span className="px-2 py-0.5 bg-danger/10 text-danger text-xs rounded">
                      Auto-Revoke
                    </span>
                  )}
                </div>
              ),
            },
          ]}
          data={filteredPrivileges}
        />
      </div>
    </div>
  );
}
