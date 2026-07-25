"use client";

import { useState, useEffect } from 'react';
import { Search, Filter, UserPlus } from 'lucide-react';
import DashboardLayout from '@/components/layout/dashboard-layout';
import PageHeader from '@/components/layout/page-header';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';
import Table from '@/components/ui/table';
import Modal from '@/components/ui/modal';
import { TrustBadge, StatusBadge } from '@/components/ui/badge';
import { formatRelativeTime } from '@/lib/utils';
import { User } from '@/types';
import TrustPassportDrawer from '@/components/users/trust-passport-drawer';
import { apiClient } from '@/lib/api-client';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterRole, setFilterRole] = useState('all');
  
  // Add User Form State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDepartment, setNewDepartment] = useState('Retail Banking');
  const [newRole, setNewRole] = useState('Branch Manager');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getUsers();
      setUsers(data);
    } catch (err: any) {
      console.error("Failed to load users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!newName || !newEmail) {
      setFormError('Name and email are required');
      return;
    }
    if (!newEmail.includes('@')) {
      setFormError('Please enter a valid email address');
      return;
    }

    try {
      setSubmitting(true);
      await apiClient.createUser({
        username: newEmail.toLowerCase(),
        name: newName,
        role: newRole,
        department: newDepartment
      });
      // Reset form
      setNewName('');
      setNewEmail('');
      setNewDepartment('Retail Banking');
      setNewRole('Branch Manager');
      setIsAddModalOpen(false);
      // Reload users list
      fetchUsers();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create user');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const nameMatch = user.name ? user.name.toLowerCase().includes(searchTerm.toLowerCase()) : false;
    const emailMatch = user.email ? user.email.toLowerCase().includes(searchTerm.toLowerCase()) : false;
    const matchesSearch = nameMatch || emailMatch;
    
    const matchesDept = filterDepartment === 'all' || user.department === filterDepartment;
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesDept && matchesRole;
  });

  const departments = ['all', ...Array.from(new Set(users.map(u => u.department).filter(Boolean)))];
  const roles = ['all', ...Array.from(new Set(users.map(u => u.role).filter(Boolean)))];

  return (
    <DashboardLayout>
      <PageHeader
        title="Users"
        description="Manage users and view their trust profiles"
        breadcrumbs={[{ label: 'Users' }]}
        actions={
          <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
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
        {loading ? (
          <div className="p-8 text-center text-text-secondary">Loading employees directory...</div>
        ) : (
          <Table
            columns={[
              {
                key: 'name',
                header: 'User',
                render: (user) => (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/60 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-white">
                        {user.name ? user.name.split(' ').map(n => n[0]).join('') : '?'}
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
                    {user.lastLogin ? formatRelativeTime(new Date(user.lastLogin)) : 'Never'}
                  </span>
                ),
              },
            ]}
            data={filteredUsers}
            onRowClick={setSelectedUser}
          />
        )}
      </div>

      {/* Add User Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setFormError('');
        }}
        title="Add Bank Employee"
        size="md"
      >
        <form onSubmit={handleAddUser} className="space-y-4">
          {formError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded text-sm">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Full Name</label>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. John Doe"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Corporate Email / Username</label>
            <Input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="e.g. john.doe@oceanbank.com"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Department</label>
              <select
                value={newDepartment}
                onChange={(e) => setNewDepartment(e.target.value)}
                className="w-full bg-card border border-border rounded px-4 py-2 text-text-primary focus:outline-none focus:border-primary"
              >
                <option value="Retail Banking">Retail Banking</option>
                <option value="Security & Compliance">Security & Compliance</option>
                <option value="Wealth Management">Wealth Management</option>
                <option value="Treasury Operations">Treasury Operations</option>
                <option value="Loan Services">Loan Services</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="w-full bg-card border border-border rounded px-4 py-2 text-text-primary focus:outline-none focus:border-primary"
              >
                <option value="Branch Manager">Branch Manager</option>
                <option value="Security Officer">Security Officer</option>
                <option value="Wealth Advisor">Wealth Advisor</option>
                <option value="Treasury Analyst">Treasury Analyst</option>
                <option value="Loan Officer">Loan Officer</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsAddModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={submitting}
            >
              {submitting ? 'Adding...' : 'Add Employee'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Trust Passport Drawer */}
      <TrustPassportDrawer
        user={selectedUser}
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
      />
    </DashboardLayout>
  );
}
