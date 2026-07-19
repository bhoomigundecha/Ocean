"use client";

import { Plus, Check } from 'lucide-react';
import Button from '@/components/ui/button';
import Badge from '@/components/ui/badge';
import { motion } from 'framer-motion';

const integrations = [
  {
    name: 'Okta',
    description: 'SAML/OIDC single sign-on integration',
    category: 'Identity Provider',
    connected: true,
    icon: '🔐',
  },
  {
    name: 'Azure AD',
    description: 'Microsoft Azure Active Directory integration',
    category: 'Identity Provider',
    connected: false,
    icon: '☁️',
  },
  {
    name: 'Splunk',
    description: 'SIEM integration for security monitoring',
    category: 'SIEM',
    connected: true,
    icon: '📊',
  },
  {
    name: 'Datadog',
    description: 'Send logs and metrics to Datadog',
    category: 'Monitoring',
    connected: false,
    icon: '🐶',
  },
  {
    name: 'PagerDuty',
    description: 'Incident management and alerting',
    category: 'Alerting',
    connected: false,
    icon: '🚨',
  },
  {
    name: 'Jira',
    description: 'Create tickets for approval workflows',
    category: 'Ticketing',
    connected: true,
    icon: '📋',
  },
];

export default function IntegrationsTab() {
  return (
    <div>
      <div className="mb-6">
        <p className="text-text-secondary">
          Connect ReLoop with your existing tools and services
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {integrations.map((integration, index) => (
          <motion.div
            key={integration.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="text-4xl">{integration.icon}</div>
              {integration.connected ? (
                <Badge variant="success">
                  <Check className="w-3 h-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="default">Not Connected</Badge>
              )}
            </div>

            <h3 className="text-lg font-semibold text-text-primary mb-2">{integration.name}</h3>
            <p className="text-sm text-text-secondary mb-3">{integration.description}</p>
            <span className="text-xs px-2 py-1 bg-background rounded text-text-secondary">
              {integration.category}
            </span>

            <div className="mt-4">
              {integration.connected ? (
                <Button variant="secondary" size="sm" className="w-full">
                  Configure
                </Button>
              ) : (
                <Button variant="primary" size="sm" className="w-full">
                  <Plus className="w-4 h-4 mr-1" />
                  Connect
                </Button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
