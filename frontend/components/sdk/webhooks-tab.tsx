"use client";

import { Plus, Edit, Trash2, Zap } from 'lucide-react';
import Button from '@/components/ui/button';
import Badge from '@/components/ui/badge';
import { mockWebhooks } from '@/lib/mock-data';
import { formatRelativeTime } from '@/lib/utils';
import { motion } from 'framer-motion';

export default function WebhooksTab() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary">
          Configure webhooks to receive real-time event notifications
        </p>
        <Button variant="primary">
          <Plus className="w-4 h-4 mr-2" />
          Create Webhook
        </Button>
      </div>

      <div className="space-y-4">
        {mockWebhooks.map((webhook, index) => (
          <motion.div
            key={webhook.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-card border border-border rounded-lg p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-text-primary">{webhook.name}</h3>
                  <Badge variant={webhook.active ? 'success' : 'danger'}>
                    {webhook.active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <code className="text-sm text-text-secondary font-mono">{webhook.url}</code>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm">
                  <Zap className="w-4 h-4 text-warning" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Trash2 className="w-4 h-4 text-danger" />
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-text-secondary mb-2">Events</p>
                <div className="flex flex-wrap gap-2">
                  {webhook.events.map((event) => (
                    <span
                      key={event}
                      className="text-xs px-2 py-1 bg-primary/10 text-primary rounded font-mono"
                    >
                      {event}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-text-secondary">Created: </span>
                  <span className="text-text-primary">{formatRelativeTime(webhook.created)}</span>
                </div>
                <div>
                  <span className="text-text-secondary">Last Triggered: </span>
                  <span className="text-text-primary">
                    {webhook.lastTriggered ? formatRelativeTime(webhook.lastTriggered) : 'Never'}
                  </span>
                </div>
                <div>
                  <span className="text-text-secondary">Secret: </span>
                  <code className="text-text-primary font-mono text-xs">{webhook.secret}</code>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
