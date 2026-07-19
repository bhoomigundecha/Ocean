"use client";

import { useState } from 'react';
import { Code, Book, Download, Plus } from 'lucide-react';
import DashboardLayout from '@/components/layout/dashboard-layout';
import PageHeader from '@/components/layout/page-header';
import Tabs from '@/components/ui/tabs';
import APIKeysTab from '@/components/sdk/api-keys-tab';
import OAuthClientsTab from '@/components/sdk/oauth-clients-tab';
import WebhooksTab from '@/components/sdk/webhooks-tab';
import SDKDownloadsTab from '@/components/sdk/sdk-downloads-tab';
import CodeSamplesTab from '@/components/sdk/code-samples-tab';
import DocumentationTab from '@/components/sdk/documentation-tab';

export default function SDKPage() {
  const tabs = [
    {
      id: 'api-keys',
      label: 'API Keys',
      icon: <Code className="w-4 h-4" />,
      content: <APIKeysTab />,
    },
    {
      id: 'oauth',
      label: 'OAuth Clients',
      icon: <Code className="w-4 h-4" />,
      content: <OAuthClientsTab />,
    },
    {
      id: 'webhooks',
      label: 'Webhooks',
      icon: <Code className="w-4 h-4" />,
      content: <WebhooksTab />,
    },
    {
      id: 'downloads',
      label: 'SDK Downloads',
      icon: <Download className="w-4 h-4" />,
      content: <SDKDownloadsTab />,
    },
    {
      id: 'samples',
      label: 'Code Samples',
      icon: <Code className="w-4 h-4" />,
      content: <CodeSamplesTab />,
    },
    {
      id: 'docs',
      label: 'Documentation',
      icon: <Book className="w-4 h-4" />,
      content: <DocumentationTab />,
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title="SDK & API"
        description="Developer resources, API keys, and integration tools"
        breadcrumbs={[{ label: 'SDK' }]}
      />

      <Tabs tabs={tabs} defaultTab="api-keys" />
    </DashboardLayout>
  );
}
