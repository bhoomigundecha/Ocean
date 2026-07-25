// Core Types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  department: string;
  role: string;
  trustScore: number;
  status: 'active' | 'inactive' | 'suspended';
  lastLogin?: Date;
  devices: Device[];
  privileges: string[];
}

export interface Device {
  id: string;
  name: string;
  type: 'desktop' | 'mobile' | 'tablet';
  os: string;
  browser: string;
  trusted: boolean;
  lastSeen: Date;
  location: string;
}

export interface TrustParameter {
  id: string;
  name: string;
  description: string;
  weight: number;
  impact: 'positive' | 'negative';
  enabled: boolean;
  category: 'device' | 'network' | 'behavior' | 'location' | 'time' | 'authentication';
}

export interface TrustScore {
  score: number;
  breakdown: {
    parameter: string;
    value: number;
    weight: number;
    contribution: number;
  }[];
  decision: 'allow' | 'challenge' | 'deny';
  reason: string;
  timestamp: Date;
}

export interface DecisionRule {
  id: string;
  name: string;
  condition: string;
  minScore: number;
  maxScore?: number;
  action: 'allow' | 'passkey' | 'biometric' | 'deny';
  order: number;
}

export interface AuthRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  timestamp: Date;
  action: string;
  resource?: string;
  trustScore: number;
  decision: 'approved' | 'denied' | 'pending';
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  device: string;
  location: string;
  ipAddress: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  usersCount: number;
  privilegesCount: number;
  color: string;
}

export interface Privilege {
  id: string;
  name: string;
  description: string;
  resource: string;
  action: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  minTrustScore: number;
  jitDuration?: number;
  autoRevoke: boolean;
  requiresApproval: boolean;
  requiresReason: boolean;
  requiresTicket: boolean;
  monitoring: boolean;
}

export interface PAMSession {
  id: string;
  userId: string;
  userName: string;
  privilege: string;
  resource: string;
  startTime: Date;
  duration: number;
  remaining: number;
  status: 'active' | 'expired' | 'revoked';
  trustScore: number;
  activity: number;
}

export interface ApprovalWorkflow {
  id: string;
  name: string;
  description: string;
  steps: ApprovalStep[];
  autoApprove: boolean;
  timeout: number;
}

export interface ApprovalStep {
  id: string;
  name: string;
  approvers: string[];
  requireAll: boolean;
  order: number;
}

export interface ApprovalRequest {
  id: string;
  userId: string;
  userName: string;
  privilege: string;
  reason: string;
  ticket?: string;
  requestedAt: Date;
  status: 'pending' | 'approved' | 'denied';
  currentStep: number;
  approvals: Approval[];
  trustScore: number;
}

export interface Approval {
  approver: string;
  action: 'approved' | 'denied';
  reason?: string;
  timestamp: Date;
}

export interface AuditLog {
  id: string;
  timestamp: Date;
  userId: string;
  userName: string;
  action: string;
  resource: string;
  result: 'success' | 'failure';
  trustScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  ipAddress: string;
  location: string;
  device: string;
  metadata: Record<string, any>;
}

export interface KPICard {
  title: string;
  value: string | number;
  change?: number;
  changeType?: 'increase' | 'decrease';
  icon: any;
  trend?: number[];
}

export interface ChartData {
  name: string;
  value: number;
  [key: string]: any;
}

// Analytics Types
export interface TrustDistribution {
  range: string;
  count: number;
  percentage: number;
}

export interface DepartmentTrust {
  department: string;
  averageTrust: number;
  userCount: number;
}

export interface RiskTrend {
  date: string;
  low: number;
  medium: number;
  high: number;
  critical: number;
}

// SDK Types
export interface APIKey {
  id: string;
  name: string;
  key: string;
  created: Date;
  lastUsed?: Date;
  expiresAt?: Date;
  permissions: string[];
  status: 'active' | 'revoked';
}

export interface OAuthClient {
  id: string;
  name: string;
  clientId: string;
  clientSecret: string;
  redirectUris: string[];
  created: Date;
  status: 'active' | 'inactive';
}

export interface Webhook {
  id: string;
  name: string;
  url: string;
  events: string[];
  secret: string;
  active: boolean;
  created: Date;
  lastTriggered?: Date;
}
