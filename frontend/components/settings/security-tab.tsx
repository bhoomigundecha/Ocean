"use client";

import { useState } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';

export default function SecurityTab() {
  const [settings, setSettings] = useState({
    mfaRequired: true,
    passwordMinLength: 12,
    passwordRequireSpecial: true,
    passwordRequireNumbers: true,
    passwordRequireUppercase: true,
    sessionDuration: 3600,
    ipWhitelist: ['192.168.1.0/24', '10.0.0.0/8'],
  });

  const [newIP, setNewIP] = useState('');

  const addIP = () => {
    if (newIP) {
      setSettings({ ...settings, ipWhitelist: [...settings.ipWhitelist, newIP] });
      setNewIP('');
    }
  };

  const removeIP = (ip: string) => {
    setSettings({ ...settings, ipWhitelist: settings.ipWhitelist.filter(i => i !== ip) });
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Authentication</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-text-primary">Require MFA</p>
              <p className="text-xs text-text-secondary">Enforce multi-factor authentication for all users</p>
            </div>
            <button
              onClick={() => setSettings({ ...settings, mfaRequired: !settings.mfaRequired })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.mfaRequired ? 'bg-primary' : 'bg-border'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.mfaRequired ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-8">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Password Policy</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Minimum Length
            </label>
            <Input
              type="number"
              value={settings.passwordMinLength}
              onChange={(e) => setSettings({ ...settings, passwordMinLength: parseInt(e.target.value) })}
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.passwordRequireSpecial}
                onChange={(e) => setSettings({ ...settings, passwordRequireSpecial: e.target.checked })}
                className="w-4 h-4 rounded border-border bg-card text-primary focus:ring-primary"
              />
              <span className="text-sm text-text-primary">Require special characters</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.passwordRequireNumbers}
                onChange={(e) => setSettings({ ...settings, passwordRequireNumbers: e.target.checked })}
                className="w-4 h-4 rounded border-border bg-card text-primary focus:ring-primary"
              />
              <span className="text-sm text-text-primary">Require numbers</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.passwordRequireUppercase}
                onChange={(e) => setSettings({ ...settings, passwordRequireUppercase: e.target.checked })}
                className="w-4 h-4 rounded border-border bg-card text-primary focus:ring-primary"
              />
              <span className="text-sm text-text-primary">Require uppercase letters</span>
            </label>
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-8">
        <h3 className="text-lg font-semibold text-text-primary mb-4">IP Whitelisting</h3>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newIP}
              onChange={(e) => setNewIP(e.target.value)}
              placeholder="192.168.1.0/24"
            />
            <Button variant="secondary" onClick={addIP}>
              <Plus className="w-4 h-4 mr-2" />
              Add
            </Button>
          </div>
          <div className="space-y-2">
            {settings.ipWhitelist.map((ip) => (
              <div key={ip} className="flex items-center justify-between bg-card border border-border rounded-lg p-3">
                <code className="text-sm text-text-primary font-mono">{ip}</code>
                <Button variant="ghost" size="sm" onClick={() => removeIP(ip)}>
                  <Trash2 className="w-4 h-4 text-danger" />
                </Button>
              </div>
            ))}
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
