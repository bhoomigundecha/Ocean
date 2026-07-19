"use client";

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import Button from '@/components/ui/button';
import { motion } from 'framer-motion';

const samples = [
  {
    title: 'Check Trust Score',
    language: 'JavaScript',
    code: `const reloop = require('@reloop/sdk');

const client = new reloop.Client({
  apiKey: process.env.RELOOP_API_KEY
});

async function checkTrust(userId) {
  const result = await client.trust.calculate({
    userId: userId,
    context: {
      device: 'trusted',
      location: 'San Francisco',
      vpn: true
    }
  });
  
  console.log('Trust Score:', result.score);
  console.log('Decision:', result.decision);
  return result;
}`,
  },
  {
    title: 'Request Privilege',
    language: 'Python',
    code: `from reloop import Client

client = Client(api_key=os.getenv('RELOOP_API_KEY'))

def request_privilege(user_id, privilege):
    result = client.privileges.request(
        user_id=user_id,
        privilege=privilege,
        reason='Production deployment',
        ticket='JIRA-1234'
    )
    
    print(f'Status: {result.status}')
    return result`,
  },
  {
    title: 'Verify Session',
    language: 'Go',
    code: `package main

import (
    "github.com/reloop/go-sdk"
)

func verifySession(sessionID string) error {
    client := reloop.NewClient(
        reloop.WithAPIKey(os.Getenv("RELOOP_API_KEY")),
    )
    
    session, err := client.Sessions.Verify(sessionID)
    if err != nil {
        return err
    }
    
    log.Printf("Trust Score: %d", session.TrustScore)
    return nil
}`,
  },
];

export default function CodeSamplesTab() {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div>
      <div className="mb-6">
        <p className="text-text-secondary">
          Common code examples to help you get started quickly
        </p>
      </div>

      <div className="space-y-6">
        {samples.map((sample, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-card border border-border rounded-lg overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <h3 className="text-lg font-semibold text-text-primary">{sample.title}</h3>
                <span className="text-sm text-text-secondary">{sample.language}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(sample.code, index)}
              >
                {copiedIndex === index ? (
                  <>
                    <Check className="w-4 h-4 mr-1 text-success" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-1" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <div className="bg-background p-6 overflow-x-auto">
              <pre className="text-sm text-text-primary font-mono">
                <code>{sample.code}</code>
              </pre>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
