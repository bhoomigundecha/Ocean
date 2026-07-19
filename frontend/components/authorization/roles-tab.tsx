"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Plus, ChevronRight } from 'lucide-react';
import Button from '@/components/ui/button';
import Drawer from '@/components/ui/drawer';
import { mockRoles } from '@/lib/mock-data';
import { Role } from '@/types';

export default function RolesTab() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary">
          Define roles and assign privileges to groups of users
        </p>
        <Button variant="primary">
          <Plus className="w-4 h-4 mr-2" />
          Create Role
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockRoles.map((role, index) => (
          <motion.div
            key={role.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => setSelectedRole(role)}
            className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 cursor-pointer transition-all hover:shadow-card-hover group"
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${role.color}20` }}
              >
                <Users className="w-6 h-6" style={{ color: role.color }} />
              </div>
              <ChevronRight className="w-5 h-5 text-text-secondary group-hover:text-primary transition-colors" />
            </div>

            <h3 className="text-lg font-semibold text-text-primary mb-2">{role.name}</h3>
            <p className="text-sm text-text-secondary mb-4 line-clamp-2">{role.description}</p>

            <div className="flex items-center gap-4 text-sm">
              <div>
                <span className="text-text-secondary">Users: </span>
                <span className="font-medium text-text-primary">{role.usersCount}</span>
              </div>
              <div>
                <span className="text-text-secondary">Privileges: </span>
                <span className="font-medium text-text-primary">{role.privilegesCount}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Role Details Drawer */}
      <Drawer
        isOpen={!!selectedRole}
        onClose={() => setSelectedRole(null)}
        title={selectedRole?.name || ''}
        size="md"
      >
        {selectedRole && (
          <div className="space-y-6">
            <div className="bg-background rounded-lg p-4">
              <p className="text-sm text-text-secondary mb-1">Description</p>
              <p className="text-text-primary">{selectedRole.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-background rounded-lg p-4">
                <p className="text-sm text-text-secondary mb-1">Total Users</p>
                <p className="text-2xl font-bold text-text-primary">{selectedRole.usersCount}</p>
              </div>
              <div className="bg-background rounded-lg p-4">
                <p className="text-sm text-text-secondary mb-1">Privileges</p>
                <p className="text-2xl font-bold text-text-primary">{selectedRole.privilegesCount}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-text-primary">Assigned Privileges</h4>
              {['Read Data', 'Write Data', 'Deploy Staging', 'View Analytics', 'Manage Users'].map((priv) => (
                <div key={priv} className="bg-background border border-border rounded-lg p-3 text-sm text-text-primary">
                  {priv}
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Button variant="primary" className="flex-1">Edit Role</Button>
              <Button variant="danger" className="flex-1">Delete Role</Button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
