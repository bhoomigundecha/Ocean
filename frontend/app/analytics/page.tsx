"use client";

import { useState } from 'react';
import { Download, Calendar } from 'lucide-react';
import DashboardLayout from '@/components/layout/dashboard-layout';
import PageHeader from '@/components/layout/page-header';
import Button from '@/components/ui/button';
import InfoCard from '@/components/cards/info-card';
import KPICard from '@/components/cards/kpi-card';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Users, Shield, Clock, AlertTriangle } from 'lucide-react';
import TrustOverTimeChart from '@/components/analytics/trust-over-time-chart';
import DepartmentTrustChart from '@/components/analytics/department-trust-chart';
import ApprovalTimesChart from '@/components/analytics/approval-times-chart';
import RiskTrendsChart from '@/components/analytics/risk-trends-chart';
import TopPrivilegesChart from '@/components/analytics/top-privileges-chart';
import BlockedActionsChart from '@/components/analytics/blocked-actions-chart';

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState('7d');

  const kpiData = [
    {
      title: 'Average Trust Score',
      value: '84',
      change: 5.2,
      changeType: 'increase' as const,
      icon: Shield,
      trend: [78, 80, 81, 82, 83, 84, 84],
    },
    {
      title: 'Active Users',
      value: '342',
      change: 8.1,
      changeType: 'increase' as const,
      icon: Users,
      trend: [300, 310, 320, 325, 335, 340, 342],
    },
    {
      title: 'Avg Approval Time',
      value: '4.2m',
      change: -12.3,
      changeType: 'decrease' as const,
      icon: Clock,
      trend: [6, 5.5, 5, 4.8, 4.5, 4.3, 4.2],
    },
    {
      title: 'Blocked Actions',
      value: '23',
      change: -18.5,
      changeType: 'decrease' as const,
      icon: AlertTriangle,
      trend: [35, 32, 28, 26, 25, 24, 23],
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title="Analytics"
        description="Executive insights and trends across your trust platform"
        breadcrumbs={[{ label: 'Analytics' }]}
        actions={
          <>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-card border border-border rounded px-4 py-2 text-text-primary focus:outline-none focus:border-primary"
            >
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
            <Button variant="secondary">
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          </>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <InfoCard title="Trust Score Distribution Over Time" className="h-[400px]">
          <TrustOverTimeChart />
        </InfoCard>
        <InfoCard title="Trust Score by Department" className="h-[400px]">
          <DepartmentTrustChart />
        </InfoCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <InfoCard title="Average Approval Times" className="h-[400px]">
          <ApprovalTimesChart />
        </InfoCard>
        <InfoCard title="Risk Trends" className="h-[400px]">
          <RiskTrendsChart />
        </InfoCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <InfoCard title="Top Privileges Used" className="h-[400px]">
          <TopPrivilegesChart />
        </InfoCard>
        <InfoCard title="Blocked Actions by Reason" className="h-[400px]">
          <BlockedActionsChart />
        </InfoCard>
      </div>
    </DashboardLayout>
  );
}
