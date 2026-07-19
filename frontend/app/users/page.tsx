"use client";

import { useState } from 'react';
import { Search, Filter, UserPlus } from 'lucide-react';
import DashboardLayout from '@/components/layout/dashboard-layout';
import PageHeader from '@/components/layout/page-header';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';
import Table from '@/components/ui/table';
import { TrustBadge, StatusBadge } from '@/components/ui/badge';
import { mockUsers } from '@/lib/mock-data';
import { formatRelativeTime } from '@/lib/utils';
import { User } from '@/types';
import TrustPassportDrawer from '@/components/users/trust-passport-drawer';

export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterRole, setFilterRole] = useState('all');

  const filteredUsers = mockUsers.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDepartment === 'all' || user.department === filterDepartment;
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesDept && matchesRole;
  });

  const departments = ['all', ...Array.from(new Set(mockUsers.map(u => u.department)))];
  const roles = ['all', ...Array.from(new Set(mockUsers.map(u => u.role)))];

  return (
    <DashboardLayout>
      <PageHeader
        title="Users"
        description="Manage users and view their trust profiles"
        breadcrumbs={[{ label: 'Users' }]}
        actions={
          <Button variant="primary">
            <UserPlus className="w-4 h-4 mr-2" />
            Add User
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={filterDepartment}
          onChange={(e) => setFilterDepartment(e.target.value)}
          className="bg-card border border-border rounded px-4 py-2 text-text-primary focus:outline-none focus:border-primary capitalize"
        >
          {departments.map(dept => (
            <option key={dept} value={dept}>{dept === 'all' ? 'All Departments' : dept}</option>
          ))}
        </select>
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="bg-card border border-border rounded px-4 py-2 text-text-primary focus:outline-none focus:border-primary"
        >
          {roles.map(role => (
            <option key={role} value={role}>{role === 'all' ? 'All Roles' : role}</option>
          ))}
        </select>
      </div>

      {/* Users Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table
          columns={[
            {
              key: 'name',
              header: 'User',
              render: (user) => (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/60 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-white">
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-text-primary">{user.name}</div>
                    <div className="text-xs text-text-secondary">{user.email}</div>
                  </div>
                </div>
              ),
            },
            {
              key: 'department',
              header: 'Department',
              render: (user) => (
                <span className="text-sm text-text-primary">{user.department}</span>
              ),
            },
            {
              key: 'role',
              header: 'Role',
              render: (user) => (
                <span className="text-sm text-text-primary">{user.role}</span>
              ),
            },
            {
              key: 'trustScore',
              header: 'Trust Score',
              render: (user) => <TrustBadge score={user.trustScore} />,
            },
            {
              key: 'status',
              header: 'Status',
              render: (user) => <StatusBadge status={user.status} />,
            },
            {
              key: 'lastLogin',
              header: 'Last Login',
              render: (user) => (
                <span className="text-sm text-text-secondary">
                  {user.lastLogin ? formatRelativeTime(user.lastLogin) : 'Never'}
                </span>
              ),
            },
          ]}
          data={filteredUsers}
          onRowClick={setSelectedUser}
        />
      </div>

      {/* Trust Passport Drawer */}
      <TrustPassportDrawer
        user={selectedUser}
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
      />
    </DashboardLayout>
  );
}
