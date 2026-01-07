
export enum MediaType {
  Image = 'IMAGE',
  Video = 'VIDEO'
}

export enum AspectRatio {
  R_1_1 = '1:1',
  R_16_9 = '16:9',
  R_9_16 = '9:16'
}

export interface MediaItemData {
  id: string;
  type: MediaType;
  prompt: string;
  url: string;
  base64?: string;
  downloadUrl?: string;
  createdAt: string;
  aspectRatio: AspectRatio;
  promptIndex?: number;
}

export interface ImageTask {
  prompt: string;
  aspectRatio: AspectRatio;
  promptIndex?: number;
}

export interface TokenStatus {
  id: string;
  value: string;
  activeRequests: number;
  totalRequests: number;
  successCount: number;
  errorCount: number;
  lastUsedAt: string | null;
  status: 'online' | 'full' | 'error';
  errorMessage?: string;
}

export interface BackendServer {
  id: string;
  name: string;
  url: string;
  isActive: boolean;
  status: 'online' | 'offline';
}

export interface UserPermissions {
  fashionSuite: boolean;
  bannerSuite: boolean;
  batchSuite: boolean;
  adminDashboard: boolean;
}

export interface UserApiKey {
  id: string;
  username: string; 
  displayName: string;
  password: string;
  key: string; // API Key cho client app
  role: 'admin' | 'user';
  credits: number;
  totalUsed: number;
  totalFailed: number;
  status: 'active' | 'suspended';
  createdAt: number;
  expirationDate: number; // 0 là vô thời hạn
  permissions: UserPermissions;
  bananaToken?: string;
  facebook?: string;
  phone?: string;
  isTestAccount?: boolean;
}

export interface RequestLog {
  id: string;
  timestamp: string;
  prompt: string;
  tokenId: string;
  proxyKeyName?: string;
  proxyKeyId?: string;
  status: 'pending' | 'success' | 'error';
  duration?: number;
  error?: string;
}
