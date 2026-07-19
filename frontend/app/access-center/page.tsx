"use client";

import { useState } from 'react';
import { Key, Shield, Grid3x3, Ban, Workflow, AlertTriangle, Activity, Clock } from 'lucide-react';
import DashboardLayout from '@/components/layout/dashboard-layout';
import PageHeader from '@/components/layout/page-header';
import Tabs from '@/components/ui/tabs';
import RolesTab from '@/components/authorization/roles-tab';
import PrivilegesTab from '@/components/authorization/privileges-tab';
import BoundariesTab from '@/components/authorization/boundaries-tab';
import ExclusionsTab from '@/components/authorization/exclusions-tab';
import WorkflowsTab from '@/components/authorization/workflows-tab';
import RiskLibraryTab from '@/components/authorization/risk-library-tab';
import PAMSessionsTab from '@/components/authorization/pam-sessions-tab';
import ApprovalHistoryTab from '@/components/authorization/approval-history-tab';

export default function AccessCenterPage() {
  const tabs = [
    {
      id: 'roles',
      label: 'Roles',
      icon: <Shield className="w-4 h-4" />,
      content: <RolesTab />,
    },
    {
      id: 'privileges',
      label: 'Privileges',
      icon: <Key className="w-4 h-4" />,
      content: <PrivilegesTab />,
    },
    {
      id: 'boundaries',
      label: 'Privilege Boundaries',
      icon: <Grid3x3 className="w-4 h-4" />,
      content: <BoundariesTab />,
    },
    {
      id: 'exclusions',
      label: 'Exclusions',
      icon: <Ban className="w-4 h-4" />,
      content: <ExclusionsTab />,
    },
    {
      id: 'workflows',
      label: 'Approval Workflows',
      icon: <Workflow className="w-4 h-4" />,
      content: <WorkflowsTab />,
    },
    {
      id: 'risk-library',
      label: 'Action Risk Library',
      icon: <AlertTriangle className="w-4 h-4" />,
      content: <RiskLibraryTab />,
    },
    {
      id: 'pam-sessions',
      label: 'Active PAM Sessions',
      icon: <Activity className="w-4 h-4" />,
      content: <PAMSessionsTab />,
    },
    {
      id: 'approval-history',
      label: 'Approval History',
      icon: <Clock className="w-4 h-4" />,
      content: <ApprovalHistoryTab />,
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title="Access Center"
        description="Manage roles, privileges, approvals, and privileged access sessions"
        breadcrumbs={[{ label: 'Access Center' }]}
      />

      <Tabs tabs={tabs} defaultTab="roles" />
    </DashboardLayout>
  );
}
