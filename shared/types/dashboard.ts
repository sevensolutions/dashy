export interface Group {
  id: string;
  name: string;
  order: number;
}

/** `image` values are ids of icons stored on the server, served at /icons/<id>. */
export type AppIconType = 'lucide' | 'image';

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
