"use client";

import { useState } from 'react';
import { RotateCcw, XCircle, Search as SearchIcon } from 'lucide-react';
import Button from '@/components/ui/button';
import Table from '@/components/ui/table';
import { TrustBadge, StatusBadge } from '@/components/ui/badge';
import { mockPAMSessions } from '@/lib/mock-data';
import { formatRelativeTime, formatDuration } from '@/lib/utils';
import Drawer from '@/components/ui/drawer';

export default function PAMSessionsTab() {
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const activeSessions = mockPAMSessions.filter(s => s.status === 'active');

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary">
          Monitor and manage active privileged access sessions
        </p>
        <div className="text-sm text-text-secondary">
          {activeSessions.length} active sessions
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table
          columns={[
            {
              key: 'userName',
              header: 'User',
              render: (session) => (
                <div>
                  <div className="font-medium text-text-primary">{session.userName}</div>
                  <div className="text-xs text-text-secondary">{session.privilege}</div>
                </div>
              ),
            },
            {
              key: 'resource',
              header: 'Resource',
              render: (session) => (
                <span className="text-sm text-text-primary font-mono">{session.resource}</span>
              ),
            },
            {
              key: 'startTime',
              header: 'Started',
              render: (session) => (
                <span className="text-sm text-text-secondary">
                  {formatRelativeTime(session.startTime)}
                </span>
              ),
            },
            {
              key: 'remaining',
              header: 'Time Remaining',
              render: (session) => {
                const percentage = (session.remaining / session.duration) * 100;
                return (
                  <div className="space-y-1 min-w-[120px]">
                    <div className="text-sm text-text-primary font-medium">
                      {formatDuration(session.remaining)}
                    </div>
                    <div className="w-full bg-background rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          percentage > 50
                            ? 'bg-success'
                            : percentage > 20
                            ? 'bg-warning'
                            : 'bg-danger'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              },
            },
            {
              key: 'trustScore',
              header: 'Trust',
              render: (session) => <TrustBadge score={session.trustScore} />,
            },
            {
              key: 'status',
              header: 'Status',
              render: (session) => <StatusBadge status={session.status} />,
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (session) => (
                <div className="flex items-center gap-2">
                  {session.status === 'active' && (
                    <>
                      <Button variant="ghost" size="sm">
                        <RotateCcw className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <XCircle className="w-4 h-4 text-danger" />
                      </Button>
                    </>
                  )}
                </div>
              ),
            },
          ]}
          data={mockPAMSessions}
          onRowClick={setSelectedSession}
        />
      </div>

      {/* Session Details Drawer */}
      <Drawer
        isOpen={!!selectedSession}
        onClose={() => setSelectedSession(null)}
        title="PAM Session Details"
        size="md"
      >
        {selectedSession && (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-semibold text-text-primary mb-1">
                  {selectedSession.userName}
                </h3>
                <p className="text-text-secondary">{selectedSession.privilege}</p>
              </div>
              <StatusBadge status={selectedSession.status} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-background rounded-lg p-4">
                <p className="text-xs text-text-secondary mb-1">Trust Score</p>
                <p className="text-2xl font-bold text-text-primary">{selectedSession.trustScore}</p>
              </div>
              <div className="bg-background rounded-lg p-4">
                <p className="text-xs text-text-secondary mb-1">Activity</p>
                <p className="text-2xl font-bold text-text-primary">{selectedSession.activity}%</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm text-text-secondary mb-1">Resource</p>
                <p className="text-text-primary font-mono">{selectedSession.resource}</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Duration</p>
                <p className="text-text-primary font-medium">
                  {formatDuration(selectedSession.duration)}
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Time Remaining</p>
                <p className="text-text-primary font-medium">
                  {formatDuration(selectedSession.remaining)}
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Started</p>
                <p className="text-text-primary font-medium">
                  {formatRelativeTime(selectedSession.startTime)}
                </p>
              </div>
            </div>

            {selectedSession.status === 'active' && (
              <div className="flex gap-3">
                <Button variant="secondary" className="flex-1">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Extend Session
                </Button>
                <Button variant="danger" className="flex-1">
                  <XCircle className="w-4 h-4 mr-2" />
                  Revoke Access
                </Button>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
