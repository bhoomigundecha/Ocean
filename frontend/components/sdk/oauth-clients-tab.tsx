"use client";

import { useState } from 'react';
import { Plus, Copy, Edit, Trash2 } from 'lucide-react';
import Button from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

interface OAuthClient {
  id: string;
  name: string;
  clientId: string;
  clientSecret: string;
  redirectUris: string[];
  status: 'active' | 'inactive';
}

export default function OAuthClientsTab() {
  const [clients] = useState<OAuthClient[]>([
    {
      id: '1',
      name: 'Production Web App',
      clientId: 'rloop_client_4f8c2a1b9e3d7c6f',
      clientSecret: 'rloop_secret_9a2c4e6f8b1d3c5e7a4b6c8d',
      redirectUris: ['https://app.company.com/callback', 'https://app.company.com/auth'],
      status: 'active',
    },
    {
      id: '2',
      name: 'Mobile App',
      clientId: 'rloop_client_1a2b3c4d5e6f7g8h',
      clientSecret: 'rloop_secret_8h7g6f5e4d3c2b1a',
      redirectUris: ['reloop://auth/callback'],
      status: 'active',
    },
  ]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary">
          Configure OAuth 2.0 clients for secure authentication
        </p>
        <Button variant="primary">
          <Plus className="w-4 h-4 mr-2" />
          Create OAuth Client
        </Button>
      </div>

      <div className="space-y-4">
        {clients.map((client, index) => (
          <motion.div
            key={client.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-card border border-border rounded-lg p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">{client.name}</h3>
                <StatusBadge status={client.status} />
              </div>
              <div className="flex items-center gap-2">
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
                <p className="text-xs text-text-secondary mb-1">Client ID</p>
                <div className="flex items-center gap-2">
                  <code className="text-sm text-text-primary font-mono bg-background px-3 py-2 rounded flex-1">
                    {client.clientId}
                  </code>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(client.clientId)}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-xs text-text-secondary mb-1">Client Secret</p>
                <div className="flex items-center gap-2">
                  <code className="text-sm text-text-primary font-mono bg-background px-3 py-2 rounded flex-1">
                    {client.clientSecret}
                  </code>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(client.clientSecret)}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-xs text-text-secondary mb-2">Redirect URIs</p>
                {client.redirectUris.map((uri, idx) => (
                  <code key={idx} className="block text-sm text-text-primary font-mono bg-background px-3 py-2 rounded mb-1">
                    {uri}
                  </code>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
