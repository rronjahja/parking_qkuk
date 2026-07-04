/** Central API configuration. Paths are relative — the Vite dev proxy
 *  (or the AppRouter in production) routes them to the CAP backend. */
export const API = {
  public: '/api/public',
  monitor: '/api/monitor',
  designer: '/api/designer',
} as const;

export const WS_PATH = '/ws';
