"use client";

import { useState } from 'react';
import { Save, Upload } from 'lucide-react';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';

export default function OrganizationTab() {
  const [settings, setSettings] = useState({
    companyName: 'Acme Corporation',
    domain: 'acme.com',
    timezone: 'America/Los_Angeles',
    defaultTrustThreshold: 70,
    sessionTimeout: 3600,
  });

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Company Information</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Company Logo
            </label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-primary/10 rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold text-primary">AC</span>
              </div>
              <Button variant="secondary" size="sm">
                <Upload className="w-4 h-4 mr-2" />
                Upload Logo
              </Button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Company Name
            </label>
            <Input
              value={settings.companyName}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Domain
            </label>
            <Input
              value={settings.domain}
              onChange={(e) => setSettings({ ...settings, domain: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-8">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Platform Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Timezone
            </label>
            <select
              value={settings.timezone}
              onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
              className="w-full bg-card border border-border rounded px-4 py-2 text-text-primary focus:outline-none focus:border-primary"
            >
              <option value="America/Los_Angeles">Pacific Time (PT)</option>
              <option value="America/Denver">Mountain Time (MT)</option>
              <option value="America/Chicago">Central Time (CT)</option>
              <option value="America/New_York">Eastern Time (ET)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Default Trust Threshold
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="0"
                max="100"
                value={settings.defaultTrustThreshold}
                onChange={(e) => setSettings({ ...settings, defaultTrustThreshold: parseInt(e.target.value) })}
                className="flex-1 h-2 bg-border rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #4F8CFF 0%, #4F8CFF ${settings.defaultTrustThreshold}%, #2A3447 ${settings.defaultTrustThreshold}%, #2A3447 100%)`,
                }}
              />
              <span className="text-sm font-medium text-text-primary w-12 text-right">
                {settings.defaultTrustThreshold}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Session Timeout (seconds)
            </label>
            <Input
              type="number"
              value={settings.sessionTimeout}
              onChange={(e) => setSettings({ ...settings, sessionTimeout: parseInt(e.target.value) })}
            />
          </div>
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
