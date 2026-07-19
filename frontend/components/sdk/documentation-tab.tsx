"use client";

import { Book, ExternalLink, FileText, Zap, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const docs = [
  {
    title: 'API Reference',
    description: 'Complete API documentation with all endpoints, parameters, and response formats',
    icon: Book,
    color: '#4F8CFF',
    url: 'https://docs.reloop.dev/api',
  },
  {
    title: 'Quickstart Guide',
    description: 'Get up and running in under 5 minutes with our step-by-step guide',
    icon: Zap,
    color: '#F59E0B',
    url: 'https://docs.reloop.dev/quickstart',
  },
  {
    title: 'Trust Calculation',
    description: 'Learn how trust scores are calculated and how to customize parameters',
    icon: Shield,
    color: '#22C55E',
    url: 'https://docs.reloop.dev/trust',
  },
  {
    title: 'Webhooks Guide',
    description: 'Set up webhooks to receive real-time notifications for events',
    icon: FileText,
    color: '#A855F7',
    url: 'https://docs.reloop.dev/webhooks',
  },
  {
    title: 'Authentication',
    description: 'Implement secure authentication with passkeys and biometrics',
    icon: Shield,
    color: '#EF4444',
    url: 'https://docs.reloop.dev/auth',
  },
  {
    title: 'Best Practices',
    description: 'Security best practices and optimization tips for production',
    icon: Book,
    color: '#10B981',
    url: 'https://docs.reloop.dev/best-practices',
  },
];

export default function DocumentationTab() {
  return (
    <div>
      <div className="mb-6">
        <p className="text-text-secondary">
          Comprehensive guides and documentation to help you integrate ReLoop
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {docs.map((doc, index) => (
          <motion.a
            key={index}
            href={doc.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-all hover:shadow-card-hover group"
          >
            <div className="flex items-start gap-4">
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `${doc.color}20` }}
              >
                <doc.icon className="w-6 h-6" style={{ color: doc.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-semibold text-text-primary">{doc.title}</h3>
                  <ExternalLink className="w-4 h-4 text-text-secondary group-hover:text-primary transition-colors" />
                </div>
                <p className="text-sm text-text-secondary">{doc.description}</p>
              </div>
            </div>
          </motion.a>
        ))}
      </div>
    </div>
  );
}
