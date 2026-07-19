"use client";

import { Save } from 'lucide-react';
import Button from '@/components/ui/button';
import { useState } from 'react';

export default function AppearanceTab() {
  const [theme] = useState('dark');

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Theme</h3>
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center gap-4">
            <div className="w-24 h-16 bg-background border-2 border-primary rounded-lg flex items-center justify-center">
              <span className="text-xs text-text-primary font-medium">Dark</span>
            </div>
            <div className="w-24 h-16 bg-gray-100 border border-border rounded-lg flex items-center justify-center opacity-50 cursor-not-allowed">
              <span className="text-xs text-gray-600 font-medium">Light</span>
            </div>
          </div>
          <p className="text-xs text-text-secondary mt-4">Dark theme only (Light theme coming soon)</p>
        </div>
      </div>

      <div className="border-t border-border pt-8">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Brand Colors</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Primary Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value="#4F8CFF"
                className="w-12 h-12 rounded cursor-pointer"
                disabled
              />
              <div className="flex-1 bg-card border border-border rounded px-3 py-2">
                <code className="text-sm text-text-primary">#4F8CFF</code>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Success Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value="#22C55E"
                className="w-12 h-12 rounded cursor-pointer"
                disabled
              />
              <div className="flex-1 bg-card border border-border rounded px-3 py-2">
                <code className="text-sm text-text-primary">#22C55E</code>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Warning Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value="#F59E0B"
                className="w-12 h-12 rounded cursor-pointer"
                disabled
              />
              <div className="flex-1 bg-card border border-border rounded px-3 py-2">
                <code className="text-sm text-text-primary">#F59E0B</code>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Danger Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value="#EF4444"
                className="w-12 h-12 rounded cursor-pointer"
                disabled
              />
              <div className="flex-1 bg-card border border-border rounded px-3 py-2">
                <code className="text-sm text-text-primary">#EF4444</code>
              </div>
            </div>
          </div>
        </div>
        <p className="text-xs text-text-secondary mt-4">Custom brand colors coming soon</p>
      </div>

      <div className="flex justify-end pt-4 border-t border-border">
        <Button variant="primary" disabled>
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>
    </div>
  );
}
