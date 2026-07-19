"use client";

import { useState } from 'react';
import { Save } from 'lucide-react';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';

export default function NotificationsTab() {
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    lowTrustAlerts: true,
    failedLoginAlerts: true,
    approvalRequests: true,
    policyChanges: true,
    slackWebhook: 'https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXX',
  });

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const NotificationToggle = ({ label, enabled, onToggle }: { label: string; enabled: boolean; onToggle: () => void }) => (
    <div className="flex items-center justify-between py-3">
      <span className="text-sm font-medium text-text-primary">{label}</span>
      <button
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          enabled ? 'bg-primary' : 'bg-border'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Email Notifications</h3>
        <div className="bg-card border border-border rounded-lg divide-y divide-border">
          <NotificationToggle
            label="Enable Email Notifications"
            enabled={notifications.emailNotifications}
            onToggle={() => toggleNotification('emailNotifications')}
          />
          <div className="p-4">
            <NotificationToggle
              label="Low Trust Score Alerts"
              enabled={notifications.lowTrustAlerts}
              onToggle={() => toggleNotification('lowTrustAlerts')}
            />
            <NotificationToggle
              label="Failed Login Attempts"
              enabled={notifications.failedLoginAlerts}
              onToggle={() => toggleNotification('failedLoginAlerts')}
            />
            <NotificationToggle
              label="Approval Requests"
              enabled={notifications.approvalRequests}
              onToggle={() => toggleNotification('approvalRequests')}
            />
            <NotificationToggle
              label="Policy Changes"
              enabled={notifications.policyChanges}
              onToggle={() => toggleNotification('policyChanges')}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-8">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Slack Integration</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Slack Webhook URL
            </label>
            <Input
              value={notifications.slackWebhook}
              onChange={(e) => setNotifications({ ...notifications, slackWebhook: e.target.value })}
              placeholder="https://hooks.slack.com/services/..."
            />
            <p className="text-xs text-text-secondary mt-1">
              Get real-time alerts in your Slack workspace
            </p>
          </div>
          <Button variant="secondary" size="sm">
            Test Connection
          </Button>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-border">
        <Button variant="primary">
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>
    </div>
  );
}
