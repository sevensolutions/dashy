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

export type CheckMethod = 'HEAD' | 'GET';

export interface App {
  id: string;
  groupId: string;
  name: string;
  url: string;
  description?: string;
  icon?: AppIconRef;
  order: number;
  statusCheck: boolean;
  /** HTTP method for the status check. HEAD falls back to GET on 405/501. */
  checkMethod: CheckMethod;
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
