import { useEffect } from 'react';
import { TopBar } from './components/TopBar';
import { Toast } from './components/Toast';
import { VisitorPage } from './modes/visitor/VisitorPage';
import { MonitorPage } from './modes/monitor/MonitorPage';
import { DesignerPage } from './modes/designer/DesignerPage';
import { useApp } from './store';
import { useLiveUpdates } from './realtime/useLiveUpdates';

export function App() {
  const mode = useApp((s) => s.mode);
  const loadAll = useApp((s) => s.loadAll);
  useLiveUpdates();

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  return (
    <div className="app">
      <TopBar />
      {mode === 'visitor' && <VisitorPage />}
      {mode === 'monitor' && <MonitorPage />}
      {mode === 'designer' && <DesignerPage />}
      <Toast />
    </div>
  );
}
