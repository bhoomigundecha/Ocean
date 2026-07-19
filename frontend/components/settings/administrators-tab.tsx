"use client";

import { Plus, Trash2 } from 'lucide-react';
import Button from '@/components/ui/button';
import Table from '@/components/ui/table';
import Badge from '@/components/ui/badge';
import { formatRelativeTime } from '@/lib/utils';

const admins = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@company.com',
    role: 'Super Admin',
    lastActive: new Date(),
  },
  {
    id: '2',
    name: 'James Wilson',
    email: 'james.wilson@company.com',
    role: 'Security Admin',
    lastActive: new Date(Date.now() - 3600000),
  },
  {
    id: '3',
    name: 'Sarah Chen',
    email: 'sarah.chen@company.com',
    role: 'User Admin',
    lastActive: new Date(Date.now() - 7200000),
  },
];

export default function AdministratorsTab() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary">
          Manage platform administrators and their permissions
        </p>
        <Button variant="primary">
          <Plus className="w-4 h-4 mr-2" />
          Add Administrator
        </Button>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table
          columns={[
            {
              key: 'name',
              header: 'Administrator',
              render: (admin) => (
                <div>
                  <div className="font-medium text-text-primary">{admin.name}</div>
                  <div className="text-xs text-text-secondary">{admin.email}</div>
                </div>
              ),
            },
            {
              key: 'role',
              header: 'Role',
              render: (admin) => (
                <Badge variant="primary">{admin.role}</Badge>
              ),
            },
            {
              key: 'lastActive',
              header: 'Last Active',
              render: (admin) => (
                <span className="text-sm text-text-secondary">
                  {formatRelativeTime(admin.lastActive)}
                </span>
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (admin) => (
                <Button variant="ghost" size="sm">
                  <Trash2 className="w-4 h-4 text-danger" />
                </Button>
              ),
            },
          ]}
          data={admins}
        />
      </div>

      <div className="mt-6 bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Admin Roles</h3>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Badge variant="primary">Super Admin</Badge>
            <p className="text-sm text-text-secondary flex-1">
              Full access to all platform features and settings
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Badge variant="primary">Security Admin</Badge>
            <p className="text-sm text-text-secondary flex-1">
              Manage security policies, trust parameters, and audit logs
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Badge variant="primary">User Admin</Badge>
            <p className="text-sm text-text-secondary flex-1">
              Manage users, roles, and privileges
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
