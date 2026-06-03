import { createRequest } from '@wujing/common';

export const request = createRequest({
  baseURL: 'http://localhost:5000',
  withToken: true,
});
