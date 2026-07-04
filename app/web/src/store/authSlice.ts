import type { StateCreator } from 'zustand';
import { clearAuth, setAuth } from '../api/http';
import { monitorApi } from '../api/monitorApi';
import { designerApi } from '../api/designerApi';

/** In-memory credentials + verified roles. Nothing is persisted on purpose. */
export interface AuthSlice {
  user: string | null;
  canMonitor: boolean;
  canDesign: boolean;

  /** Verifies credentials against a role-protected endpoint. Throws on failure. */
  login(user: string, password: string, role: 'monitor' | 'designer'): Promise<void>;
  logout(): void;
}

export const createAuthSlice: StateCreator<AuthSlice, [], [], AuthSlice> = (set) => ({
  user: null,
  canMonitor: false,
  canDesign: false,

  async login(user, password, role) {
    setAuth(user, password);
    try {
      if (role === 'designer') {
        await designerApi.probe();
        set({ user, canDesign: true, canMonitor: true });
      } else {
        await monitorApi.probe();
        set({ user, canMonitor: true });
      }
    } catch (err) {
      clearAuth();
      set({ user: null, canMonitor: false, canDesign: false });
      throw err;
    }
  },

  logout() {
    clearAuth();
    set({ user: null, canMonitor: false, canDesign: false });
  },
});
