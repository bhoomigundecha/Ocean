"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { mockApprovalRequests } from '@/lib/mock-data';
import { formatRelativeTime } from '@/lib/utils';
import { TrustBadge, StatusBadge } from '@/components/ui/badge';

export default function ApprovalHistoryTab() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary">
          View all approval requests and their status
        </p>
      </div>

      <div className="space-y-4">
        {mockApprovalRequests.map((request, index) => (
          <motion.div
            key={request.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-card border border-border rounded-lg p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-text-primary">
                    {request.userName}
                  </h3>
                  <StatusBadge status={request.status} />
                  <TrustBadge score={request.trustScore} />
                </div>
                <p className="text-sm text-text-secondary mb-1">
                  Requested: {request.privilege}
                </p>
                <p className="text-sm text-text-secondary">
                  {formatRelativeTime(request.requestedAt)}
                </p>
              </div>
            </div>

            {/* Reason */}
            <div className="bg-background rounded-lg p-4 mb-4">
              <p className="text-sm text-text-secondary mb-1">Reason</p>
              <p className="text-text-primary">{request.reason}</p>
              {request.ticket && (
                <p className="text-sm text-primary mt-2">Ticket: {request.ticket}</p>
              )}
            </div>

            {/* Approval Chain */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-text-primary">Approval Chain</p>
              {request.approvals.length > 0 ? (
                request.approvals.map((approval, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3 bg-background rounded-lg"
                  >
                    {approval.action === 'approved' ? (
                      <CheckCircle className="w-5 h-5 text-success" />
                    ) : (
                      <XCircle className="w-5 h-5 text-danger" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-text-primary">
                        {approval.approver}
                      </p>
                      {approval.reason && (
                        <p className="text-xs text-text-secondary">{approval.reason}</p>
                      )}
                    </div>
                    <span className="text-xs text-text-secondary">
                      {formatRelativeTime(approval.timestamp)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
                  <Clock className="w-5 h-5 text-warning" />
                  <p className="text-sm text-text-secondary">Awaiting approval...</p>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
