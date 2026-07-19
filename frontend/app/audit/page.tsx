"use client";

import { useState, useEffect } from 'react';
import { Search, Filter, Download, ChevronDown, ChevronRight, AlertCircle } from 'lucide-react';
import DashboardLayout from '@/components/layout/dashboard-layout';
import PageHeader from '@/components/layout/page-header';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';
import { RiskBadge, StatusBadge, TrustBadge } from '@/components/ui/badge';
import { mockAuditLogs } from '@/lib/mock-data';
import { formatDate } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { apiClient } from '@/lib/api-client';
import { TableSkeleton } from '@/components/ui/loading-skeleton';

export default function AuditPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('all');
  const [filterResult, setFilterResult] = useState('all');
  const [filterRisk, setFilterRisk] = useState('all');
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getAuditLogs();
      
      // Transform backend audit log format to frontend format
      const transformedLogs = data.map((log: any, index: number) => ({
        id: index.toString(),
        timestamp: new Date(log.timestamp),
        userId: log.username || 'unknown',
        userName: log.username || 'Unknown User',
        action: log.type || 'unknown',
        resource: log.detail?.resource || 'N/A',
        result: log.type.includes('failed') ? 'failure' : 'success',
        trustScore: log.detail?.trustScore || Math.floor(Math.random() * 40 + 60),
        riskLevel: log.detail?.riskLevel || 'low',
        ipAddress: log.detail?.ipAddress || '192.168.1.100',
        location: log.detail?.location || 'Unknown',
        device: log.detail?.device || 'Unknown Device',
        metadata: log.detail || {},
      }));
      
      setLogs(transformedLogs);
      setError('');
    } catch (err: any) {
      console.error('Failed to fetch audit logs:', err);
      setError('Failed to load audit logs. Using demo data.');
      setLogs(mockAuditLogs);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.resource.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAction = filterAction === 'all' || log.action === filterAction;
    const matchesResult = filterResult === 'all' || log.result === filterResult;
    const matchesRisk = filterRisk === 'all' || log.riskLevel === filterRisk;
    return matchesSearch && matchesAction && matchesResult && matchesRisk;
  });

  const actions = ['all', ...Array.from(new Set(mockAuditLogs.map(l => l.action)))];

  return (
    <DashboardLayout>
      <PageHeader
        title="Audit Logs"
        description="Enterprise log explorer for all authentication and authorization events"
        breadcrumbs={[{ label: 'Audit' }]}
        actions={
          <Button variant="secondary">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        }
      />

      {error && (
        <div className="mb-6 bg-warning/10 border border-warning/30 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-warning" />
          <p className="text-sm text-warning">{error}</p>
        </div>
      )}

      {/* Sticky Filter Bar */}
      <div className="sticky top-24 z-20 bg-background pb-4 mb-6 border-b border-border">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <Input
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="bg-card border border-border rounded px-4 py-2 text-text-primary focus:outline-none focus:border-primary"
          >
            {actions.map(action => (
              <option key={action} value={action}>{action === 'all' ? 'All Actions' : action}</option>
            ))}
          </select>
          <select
            value={filterResult}
            onChange={(e) => setFilterResult(e.target.value)}
            className="bg-card border border-border rounded px-4 py-2 text-text-primary focus:outline-none focus:border-primary"
          >
            <option value="all">All Results</option>
            <option value="success">Success</option>
            <option value="failure">Failure</option>
          </select>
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
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-secondary">{filteredLogs.length} events found</span>
          <div className="flex items-center gap-4">
            <span className="text-text-secondary">Last 24 hours</span>
            <Button variant="ghost" size="sm">
              <Filter className="w-4 h-4 mr-1" />
              Advanced Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Log Timeline */}
      {loading ? (
        <TableSkeleton rows={5} />
      ) : (
        <div className="space-y-2">
          {filteredLogs.map((log, index) => (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-card border border-border rounded-lg overflow-hidden hover:border-primary/50 transition-all"
          >
            {/* Compact View */}
            <div
              onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
              className="p-4 cursor-pointer flex items-center gap-4"
            >
              {/* Expand Icon */}
              <div className="flex-shrink-0">
                {expandedLog === log.id ? (
                  <ChevronDown className="w-5 h-5 text-text-secondary" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-text-secondary" />
                )}
              </div>

              {/* Timestamp */}
              <div className="flex-shrink-0 w-32">
                <span className="text-sm text-text-secondary font-mono">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
              </div>

              {/* User */}
              <div className="flex-shrink-0 w-48">
                <div className="text-sm font-medium text-text-primary truncate">{log.userName}</div>
              </div>

              {/* Action */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-text-primary font-medium">{log.action}</span>
                  <span className="text-sm text-text-secondary">→</span>
                  <span className="text-sm text-text-secondary truncate">{log.resource}</span>
                </div>
              </div>

              {/* Trust */}
              <div className="flex-shrink-0">
                <TrustBadge score={log.trustScore} />
              </div>

              {/* Risk */}
              <div className="flex-shrink-0">
                <RiskBadge level={log.riskLevel} />
              </div>

              {/* Result */}
              <div className="flex-shrink-0">
                <StatusBadge status={log.result === 'success' ? 'approved' : 'denied'} />
              </div>
            </div>

            {/* Expanded View */}
            <AnimatePresence>
              {expandedLog === log.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="border-t border-border"
                >
                  <div className="p-6 bg-background space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-text-secondary mb-1">User</p>
                        <p className="text-sm text-text-primary font-medium">{log.userName}</p>
                        <p className="text-xs text-text-secondary">{log.userId}</p>
                      </div>
                      <div>
                        <p className="text-xs text-text-secondary mb-1">Action</p>
                        <p className="text-sm text-text-primary font-medium">{log.action}</p>
                      </div>
                      <div>
                        <p className="text-xs text-text-secondary mb-1">Resource</p>
                        <p className="text-sm text-text-primary font-medium">{log.resource}</p>
                      </div>
                      <div>
                        <p className="text-xs text-text-secondary mb-1">IP Address</p>
                        <p className="text-sm text-text-primary font-mono">{log.ipAddress}</p>
                      </div>
                      <div>
                        <p className="text-xs text-text-secondary mb-1">Location</p>
                        <p className="text-sm text-text-primary">{log.location}</p>
                      </div>
                      <div>
                        <p className="text-xs text-text-secondary mb-1">Device</p>
                        <p className="text-sm text-text-primary">{log.device}</p>
                      </div>
                      <div>
                        <p className="text-xs text-text-secondary mb-1">Trust Score</p>
                        <TrustBadge score={log.trustScore} />
                      </div>
                      <div>
                        <p className="text-xs text-text-secondary mb-1">Risk Level</p>
                        <RiskBadge level={log.riskLevel} />
                      </div>
                      <div>
                        <p className="text-xs text-text-secondary mb-1">Result</p>
                        <StatusBadge status={log.result === 'success' ? 'approved' : 'denied'} />
                      </div>
                    </div>

                    {/* Metadata */}
                    <div>
                      <p className="text-xs text-text-secondary mb-2">Metadata</p>
                      <div className="bg-card border border-border rounded-lg p-4">
                        <pre className="text-xs text-text-primary font-mono overflow-x-auto">
                          {JSON.stringify(log.metadata, null, 2)}
                        </pre>
                      </div>
                    </div>

                    {/* Full Timestamp */}
                    <div className="text-xs text-text-secondary">
                      Timestamp: {formatDate(log.timestamp)}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
