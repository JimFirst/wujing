import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import type { ApiResponse } from '../types/api';

export interface RequestOptions extends AxiosRequestConfig {
  baseURL?: string;
}

export function createRequest(options: RequestOptions = {}): AxiosInstance {
  const instance = axios.create({
    baseURL: options.baseURL || '',
    timeout: 10000,
    ...options,
  });

  instance.interceptors.request.use(
    config => {
      return config;
    },
    (error: AxiosError) => {
      return Promise.reject(error);
    }
  );

  instance.interceptors.response.use(
    (response: AxiosResponse<ApiResponse>) => {
      return response;
    },
    (error: AxiosError<ApiResponse>) => {
      if (error.response?.data?.message) {
        console.error('API Error:', error.response.data.message);
      }
      return Promise.reject(error);
    }
  );

  return instance;
}

export const request = createRequest();

export { axios };
export type { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError };
