export interface Group {
  id: string;
  name: string;
  order: number;
}

export type AppIconType = 'lucide' | 'url';

export interface AppIconRef {
  type: AppIconType;
  value: string;
}

export interface App {
  id: string;
  groupId: string;
  name: string;
  url: string;
  description?: string;
  icon?: AppIconRef;
  order: number;
  statusCheck: boolean;
}

export interface DashboardData {
  version: 1;
  groups: Group[];
  apps: App[];
}

export interface AppStatus {
  up: boolean;
  code?: number;
  ms?: number;
  error?: string;
  checkedAt: string;
}

export type StatusMap = Record<string, AppStatus>;
