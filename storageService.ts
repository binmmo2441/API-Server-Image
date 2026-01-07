
import { UserApiKey, BackendServer, TokenStatus } from '../types';

const DB_KEYS = {
  USERS_PREFIX: 'db_user_',
  CONFIG: 'db_server_config',
  TOKENS: 'db_cluster_tokens'
};

export const storageService = {
  init() {
    if (!this.getUser('admin')) {
      const admin: UserApiKey = {
        id: 'root_admin',
        username: 'admin',
        displayName: 'Hệ thống Quản trị',
        password: '2441',
        key: 'admin_master_key',
        role: 'admin',
        credits: 999999,
        totalUsed: 0,
        totalFailed: 0,
        status: 'active',
        createdAt: Date.now(),
        expirationDate: 0,
        permissions: {
          fashionSuite: true,
          bannerSuite: true,
          batchSuite: true,
          adminDashboard: true
        }
      };
      this.saveUser(admin);
    }
  },

  // Database thực tế: Mỗi user là một bản ghi riêng biệt
  getUser(username: string): UserApiKey | null {
    const data = localStorage.getItem(`${DB_KEYS.USERS_PREFIX}${username.toLowerCase()}`);
    return data ? JSON.parse(data) : null;
  },

  saveUser(user: UserApiKey) {
    localStorage.setItem(`${DB_KEYS.USERS_PREFIX}${user.username.toLowerCase()}`, JSON.stringify(user));
  },

  deleteUser(username: string) {
    localStorage.removeItem(`${DB_KEYS.USERS_PREFIX}${username.toLowerCase()}`);
  },

  getAllUsers(): UserApiKey[] {
    const users: UserApiKey[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(DB_KEYS.USERS_PREFIX)) {
        const data = localStorage.getItem(key);
        if (data) users.push(JSON.parse(data));
      }
    }
    return users.sort((a, b) => b.createdAt - a.createdAt);
  },

  // Cấu hình Cluster
  getTokens(): TokenStatus[] {
    const data = localStorage.getItem(DB_KEYS.TOKENS);
    return data ? JSON.parse(data) : [];
  },

  saveTokens(tokens: TokenStatus[]) {
    localStorage.setItem(DB_KEYS.TOKENS, JSON.stringify(tokens));
  },

  getConfig() {
    const data = localStorage.getItem(DB_KEYS.CONFIG);
    return data ? JSON.parse(data) : {
      servers: [{ id: 'main', name: 'Imagen 3.5 Primary', url: 'https://aisandbox-pa.googleapis.com/v1/whisk:generateImage', isActive: true, status: 'online' }],
      settings: { pricePerRequest: 1 }
    };
  },

  saveConfig(config: any) {
    localStorage.setItem(DB_KEYS.CONFIG, JSON.stringify(config));
  },

  getFSLogs() {
    return JSON.parse(localStorage.getItem('sys_events') || '[]');
  },

  logEvent(op: string) {
    const logs = JSON.parse(localStorage.getItem('sys_events') || '[]');
    logs.unshift({ timestamp: new Date().toISOString(), operation: op });
    localStorage.setItem('sys_events', JSON.stringify(logs.slice(0, 50)));
  }
};
