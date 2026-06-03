import { create } from 'zustand';

export interface SDKState {
  options: Record<string, unknown>;
}

export const useSDKStore = create<SDKState>(set => ({
  options: {},
}));
