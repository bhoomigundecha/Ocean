"use client";

import { useState } from 'react';
import { Plus, Copy, Trash2, Eye, EyeOff } from 'lucide-react';
import Button from '@/components/ui/button';
import Table from '@/components/ui/table';
import { StatusBadge } from '@/components/ui/badge';
import { mockAPIKeys } from '@/lib/mock-data';
import { formatRelativeTime } from '@/lib/utils';
import { motion } from 'framer-motion';

export default function APIKeysTab() {
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const toggleKeyVisibility = (id: string) => {
    setShowKey(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const maskKey = (key: string) => {
    return key.slice(0, 15) + '••••••••••••••••';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary">
          Create and manage API keys for programmatic access
        </p>
        <Button variant="primary">
          <Plus className="w-4 h-4 mr-2" />
          Create API Key
        </Button>
      </div>

      <div className="space-y-4">
        {mockAPIKeys.map((apiKey, index) => (
          <motion.div
            key={apiKey.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-card border border-border rounded-lg p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-text-primary mb-1">{apiKey.name}</h3>
                <div className="flex items-center gap-2">
                  <code className="text-sm text-text-secondary font-mono bg-background px-2 py-1 rounded">
                    {showKey[apiKey.id] ? apiKey.key : maskKey(apiKey.key)}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleKeyVisibility(apiKey.id)}
                  >
                    {showKey[apiKey.id] ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(apiKey.key)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={apiKey.status} />
                <Button variant="ghost" size="sm">
                  <Trash2 className="w-4 h-4 text-danger" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-text-secondary">Created: </span>
                <span className="text-text-primary">{formatRelativeTime(apiKey.created)}</span>
              </div>
              <div>
                <span className="text-text-secondary">Last Used: </span>
                <span className="text-text-primary">
                  {apiKey.lastUsed ? formatRelativeTime(apiKey.lastUsed) : 'Never'}
                </span>
              </div>
              <div>
                <span className="text-text-secondary">Permissions: </span>
                <span className="text-text-primary">{apiKey.permissions.join(', ')}</span>
              </div>
              <div>
                <span className="text-text-secondary">Expires: </span>
                <span className="text-text-primary">
                  {apiKey.expiresAt ? formatRelativeTime(apiKey.expiresAt) : 'Never'}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
