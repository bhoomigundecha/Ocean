"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  ShieldAlert,
  Clock,
  Activity,
  AlertTriangle,
  Users,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/dashboard-layout';
import PageHeader from '@/components/layout/page-header';
import KPICard from '@/components/cards/kpi-card';
import InfoCard from '@/components/cards/info-card';
import Button from '@/components/ui/button';
import Drawer from '@/components/ui/drawer';
import Table from '@/components/ui/table';
import { TrustBadge, RiskBadge, StatusBadge } from '@/components/ui/badge';
import { mockAuthRequests, mockPAMSessions } from '@/lib/mock-data';
import { formatRelativeTime } from '@/lib/utils';
import AuthTrendChart from '@/components/charts/auth-trend-chart';
import TrustDistributionChart from '@/components/charts/trust-distribution-chart';
import RecentEventsTimeline from '@/components/charts/recent-events-timeline';

export default function DashboardPage() {
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  const kpiData = [
    {
      title: 'Authentication Requests',
      value: '2,847',
      change: 12.5,
      changeType: 'increase' as const,
      icon: Shield,
      trend: [45, 52, 48, 65, 70, 68, 75],
    },
    {
      title: 'Blocked Logins',
      value: '23',
      change: -8.2,
      changeType: 'decrease' as const,
      icon: ShieldAlert,
      trend: [12, 15, 14, 10, 8, 9, 7],
    },
    {
      title: 'Pending Approvals',
      value: '7',
      icon: Clock,
      trend: [3, 5, 4, 6, 8, 7, 7],
    },
    {
      title: 'Active PAM Sessions',
      value: mockPAMSessions.filter(s => s.status === 'active').length.toString(),
      icon: Activity,
      trend: [2, 3, 2, 4, 3, 2, 2],
    },
    {
      title: 'High Risk Sessions',
      value: '4',
      change: -25,
      changeType: 'decrease' as const,
      icon: AlertTriangle,
      trend: [8, 7, 6, 5, 4, 5, 4],
    },
    {
      title: 'Active Users',
      value: '342',
      change: 3.2,
      changeType: 'increase' as const,
      icon: Users,
      trend: [320, 325, 330, 335, 338, 340, 342],
    },
  ];

  const recentRequests = mockAuthRequests.slice(0, 5);
  const activeSessions = mockPAMSessions.filter(s => s.status === 'active');

  return (
    <DashboardLayout>
      <PageHeader
        title="Dashboard"
        description="Monitor authentication requests, trust scores, and active sessions"
        breadcrumbs={[{ label: 'Dashboard' }]}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {kpiData.map((kpi, index) => (
          <motion.div
            key={kpi.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <KPICard {...kpi} />
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <InfoCard title="Authentication Trend" className="h-[400px]">
          <AuthTrendChart />
        </InfoCard>
        <InfoCard title="Trust Distribution" className="h-[400px]">
          <TrustDistributionChart />
        </InfoCard>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <InfoCard
          title="Active PAM Sessions"
          actions={
            <Button variant="ghost" size="sm">
              View All
            </Button>
          }
        >
          <Table
            columns={[
              {
                key: 'userName',
                header: 'User',
                render: (session) => (
                  <div>
                    <div className="font-medium text-text-primary">{session.userName}</div>
                    <div className="text-xs text-text-secondary">{session.privilege}</div>
                  </div>
                ),
              },
              {
                key: 'remaining',
                header: 'Time Left',
                render: (session) => {
                  const minutes = Math.floor(session.remaining / 60);
                  const percentage = (session.remaining / session.duration) * 100;
                  return (
                    <div className="space-y-1">
                      <div className="text-sm text-text-primary">{minutes}m</div>
                      <div className="w-full bg-card rounded-full h-1.5">
                        <div
                          className="bg-primary h-1.5 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                },
              },
              {
                key: 'trustScore',
                header: 'Trust',
                render: (session) => <TrustBadge score={session.trustScore} />,
              },
            ]}
            data={activeSessions}
            emptyMessage="No active PAM sessions"
          />
        </InfoCard>

        <InfoCard
          title="Recent Login Requests"
          actions={
            <Button variant="ghost" size="sm">
              View All
            </Button>
          }
        >
          <Table
            columns={[
              {
                key: 'userName',
                header: 'User',
                render: (request) => (
                  <div>
                    <div className="font-medium text-text-primary">{request.userName}</div>
                    <div className="text-xs text-text-secondary">{request.location}</div>
                  </div>
                ),
              },
              {
                key: 'timestamp',
                header: 'Time',
                render: (request) => (
                  <span className="text-sm text-text-secondary">
                    {formatRelativeTime(request.timestamp)}
                  </span>
                ),
              },
              {
                key: 'trustScore',
                header: 'Trust',
                render: (request) => <TrustBadge score={request.trustScore} />,
              },
              {
                key: 'decision',
                header: 'Status',
                render: (request) => <StatusBadge status={request.decision} />,
              },
            ]}
            data={recentRequests}
            onRowClick={setSelectedRequest}
            emptyMessage="No recent requests"
          />
        </InfoCard>
      </div>

      {/* Recent Events Timeline */}
      <InfoCard title="Recent Events">
        <RecentEventsTimeline />
      </InfoCard>

      {/* Request Details Drawer */}
      <Drawer
        isOpen={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        title="Request Details"
        size="md"
      >
        {selectedRequest && (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-semibold text-text-primary mb-1">
                  {selectedRequest.userName}
                </h3>
                <p className="text-text-secondary">{selectedRequest.userEmail}</p>
              </div>
              <StatusBadge status={selectedRequest.decision} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-background rounded-lg p-4">
                <p className="text-xs text-text-secondary mb-1">Trust Score</p>
                <p className="text-2xl font-bold text-text-primary">{selectedRequest.trustScore}</p>
              </div>
              <div className="bg-background rounded-lg p-4">
                <p className="text-xs text-text-secondary mb-1">Risk Level</p>
                <RiskBadge level={selectedRequest.riskLevel} />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm text-text-secondary mb-1">Action</p>
                <p className="text-text-primary font-medium">{selectedRequest.action}</p>
              </div>
              {selectedRequest.resource && (
                <div>
                  <p className="text-sm text-text-secondary mb-1">Resource</p>
                  <p className="text-text-primary font-medium">{selectedRequest.resource}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-text-secondary mb-1">Device</p>
                <p className="text-text-primary font-medium">{selectedRequest.device}</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Location</p>
                <p className="text-text-primary font-medium">{selectedRequest.location}</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">IP Address</p>
                <p className="text-text-primary font-mono text-sm">{selectedRequest.ipAddress}</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Timestamp</p>
                <p className="text-text-primary font-medium">
                  {formatRelativeTime(selectedRequest.timestamp)}
                </p>
              </div>
            </div>

            {selectedRequest.decision === 'denied' && (
              <div className="bg-danger/10 border border-danger/30 rounded-lg p-4">
                <p className="text-sm font-medium text-danger mb-1">Access Denied</p>
                <p className="text-sm text-text-secondary">
                  Trust score below minimum threshold. Suspicious activity detected.
                </p>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </DashboardLayout>
  );
}
