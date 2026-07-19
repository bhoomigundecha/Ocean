"use client";

import { Download, ExternalLink } from 'lucide-react';
import Button from '@/components/ui/button';
import { motion } from 'framer-motion';

const sdks = [
  {
    name: 'JavaScript / TypeScript',
    description: 'Official SDK for Node.js and browser environments',
    version: 'v2.4.1',
    icon: '🟨',
    downloads: '12.5K',
    docs: 'https://docs.reloop.dev/sdk/javascript',
  },
  {
    name: 'Python',
    description: 'Official SDK for Python 3.8+',
    version: 'v1.8.2',
    icon: '🐍',
    downloads: '8.2K',
    docs: 'https://docs.reloop.dev/sdk/python',
  },
  {
    name: 'Go',
    description: 'Official SDK for Go 1.19+',
    version: 'v1.5.0',
    icon: '🔵',
    downloads: '6.1K',
    docs: 'https://docs.reloop.dev/sdk/go',
  },
  {
    name: 'Java',
    description: 'Official SDK for Java 11+',
    version: 'v1.3.4',
    icon: '☕',
    downloads: '4.8K',
    docs: 'https://docs.reloop.dev/sdk/java',
  },
  {
    name: 'Ruby',
    description: 'Official SDK for Ruby 2.7+',
    version: 'v1.2.1',
    icon: '💎',
    downloads: '3.2K',
    docs: 'https://docs.reloop.dev/sdk/ruby',
  },
  {
    name: 'PHP',
    description: 'Official SDK for PHP 8.0+',
    version: 'v1.1.0',
    icon: '🐘',
    downloads: '2.5K',
    docs: 'https://docs.reloop.dev/sdk/php',
  },
];

export default function SDKDownloadsTab() {
  return (
    <div>
      <div className="mb-6">
        <p className="text-text-secondary">
          Download official SDKs for your preferred programming language
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sdks.map((sdk, index) => (
          <motion.div
            key={sdk.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-all hover:shadow-card-hover"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="text-4xl">{sdk.icon}</div>
              <span className="text-xs px-2 py-1 bg-background rounded text-text-secondary">
                {sdk.version}
              </span>
            </div>

            <h3 className="text-lg font-semibold text-text-primary mb-2">{sdk.name}</h3>
            <p className="text-sm text-text-secondary mb-4">{sdk.description}</p>

            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-text-secondary">{sdk.downloads} downloads</span>
            </div>

            <div className="flex gap-2">
              <Button variant="primary" size="sm" className="flex-1">
                <Download className="w-4 h-4 mr-1" />
                Download
              </Button>
              <Button variant="ghost" size="sm">
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
