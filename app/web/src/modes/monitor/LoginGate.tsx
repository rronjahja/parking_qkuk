import { useState, type ReactNode } from 'react';
import { useApp } from '../../store';
import { T } from '../../i18n/sq';

interface Props {
  role: 'monitor' | 'designer';
  children: ReactNode;
}

/** Blocks a mode behind a credential check against the role-protected API. */
export function LoginGate({ role, children }: Props) {
  const canMonitor = useApp((s) => s.canMonitor);
  const canDesign = useApp((s) => s.canDesign);
  const login = useApp((s) => s.login);

  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const authorized = role === 'designer' ? canDesign : canMonitor;
  if (authorized) return <>{children}</>;

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await login(user, password, role);
    } catch {
      setError(T.loginFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stage">
      <div className="login-wrap">
        <div className="panel login-card">
          <h3>{role === 'designer' ? T.loginDesigner : T.loginMonitor}</h3>
          <div className="field">
            <label htmlFor="login-user">{T.user}</label>
            <input id="login-user" value={user} onChange={(e) => setUser(e.target.value)} autoFocus />
          </div>
          <div className="field">
            <label htmlFor="login-pass">{T.password}</label>
            <input
              id="login-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
            />
          </div>
          <button className="btn primary" onClick={submit} disabled={busy || !user}>
            {busy ? T.checking : T.signIn}
          </button>
          {error && <div className="login-error">{error}</div>}
          <p className="hint" style={{ marginTop: 10 }}>
            {role === 'designer' ? T.demoDesigner : T.demoMonitor}
          </p>
        </div>
      </div>
    </div>
  );
}
