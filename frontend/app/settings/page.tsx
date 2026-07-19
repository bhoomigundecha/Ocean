"use client";

import { Building2, Bell, Shield, Palette, Users, Plug } from 'lucide-react';
import DashboardLayout from '@/components/layout/dashboard-layout';
import PageHeader from '@/components/layout/page-header';
import Tabs from '@/components/ui/tabs';
import OrganizationTab from '@/components/settings/organization-tab';
import NotificationsTab from '@/components/settings/notifications-tab';
import SecurityTab from '@/components/settings/security-tab';
import AppearanceTab from '@/components/settings/appearance-tab';
import AdministratorsTab from '@/components/settings/administrators-tab';
import IntegrationsTab from '@/components/settings/integrations-tab';

export default function SettingsPage() {
  const tabs = [
    {
      id: 'organization',
      label: 'Organization',
      icon: <Building2 className="w-4 h-4" />,
      content: <OrganizationTab />,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: <Bell className="w-4 h-4" />,
      content: <NotificationsTab />,
    },
    {
      id: 'security',
      label: 'Security',
      icon: <Shield className="w-4 h-4" />,
      content: <SecurityTab />,
    },
    {
      id: 'appearance',
      label: 'Appearance',
      icon: <Palette className="w-4 h-4" />,
      content: <AppearanceTab />,
    },
    {
      id: 'administrators',
      label: 'Administrators',
      icon: <Users className="w-4 h-4" />,
      content: <AdministratorsTab />,
    },
    {
      id: 'integrations',
      label: 'Integrations',
      icon: <Plug className="w-4 h-4" />,
      content: <IntegrationsTab />,
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title="Settings"
        description="Configure your platform settings and preferences"
        breadcrumbs={[{ label: 'Settings' }]}
      />

      <Tabs tabs={tabs} defaultTab="organization" />
    </DashboardLayout>
  );
}
