"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save } from 'lucide-react';
import Button from '@/components/ui/button';
import { mockRoles, mockPrivileges } from '@/lib/mock-data';

export default function BoundariesTab() {
  const [matrix, setMatrix] = useState<Record<string, Record<string, boolean>>>(() => {
    const initial: Record<string, Record<string, boolean>> = {};
    mockRoles.forEach(role => {
      initial[role.id] = {};
      mockPrivileges.forEach(priv => {
        initial[role.id][priv.id] = Math.random() > 0.5;
      });
    });
    return initial;
  });

  const togglePermission = (roleId: string, privId: string) => {
    setMatrix(prev => ({
      ...prev,
      [roleId]: {
        ...prev[roleId],
        [privId]: !prev[roleId][privId],
      },
    }));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-text-secondary">
          Define which roles have access to which privileges
        </p>
        <Button variant="primary">
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider border-r border-border sticky left-0 bg-background z-20">
                  Role / Privilege
                </th>
                {mockPrivileges.map(priv => (
                  <th
                    key={priv.id}
                    className="px-4 py-3 text-center text-xs font-semibold text-text-secondary uppercase tracking-wider min-w-[120px]"
                  >
                    <div className="transform -rotate-45 origin-left translate-y-2">
                      {priv.name}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {mockRoles.map((role, roleIndex) => (
                <motion.tr
                  key={role.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: roleIndex * 0.05 }}
                  className="hover:bg-card/50"
                >
                  <td className="px-4 py-4 text-sm font-medium text-text-primary border-r border-border sticky left-0 bg-card z-10">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: role.color }}
                      />
                      {role.name}
                    </div>
                  </td>
                  {mockPrivileges.map(priv => (
                    <td key={priv.id} className="px-4 py-4 text-center">
                      <button
                        onClick={() => togglePermission(role.id, priv.id)}
                        className={`w-6 h-6 rounded border-2 transition-all ${
                          matrix[role.id][priv.id]
                            ? 'bg-primary border-primary'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        {matrix[role.id][priv.id] && (
                          <svg className="w-full h-full text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>
                    </td>
                  ))}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 bg-primary border-primary"></div>
          <span className="text-text-secondary">Granted</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-border"></div>
          <span className="text-text-secondary">Denied</span>
        </div>
      </div>
    </div>
  );
}
