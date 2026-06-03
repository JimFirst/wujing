import { createRequest } from '@wujing/common';

export interface SDKServiceConfig {
  apiBaseUrl?: string;
}

export function createSDKService(config: SDKServiceConfig = {}) {
  const request = createRequest({
    baseURL: config.apiBaseUrl || 'http://localhost:5000',
    withToken: false,
  });

  return {
    getStatus() {
      return request.get('/api/health');
    },
  };
}

export const sdkService = createSDKService();