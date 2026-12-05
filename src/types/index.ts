export type ThemeMode = 'dark' | 'light' | 'system';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatarUrl?: string;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'paused' | 'draft' | 'failed';
  lastRun: string;
  steps: WorkflowStep[];
}

export type StepType = 'gen' | 'save' | 'act';

export interface WorkflowStep {
  type: StepType;
  label: string;
  description: string;
}

export interface Conversation {
  id: string;
  title: string;
  preview: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

export interface ContentFeature {
  title: string;
  subtitle: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  steps: number;
}

export type BadgeStatus = 'active' | 'paused' | 'draft' | 'failed' | 'ok';
