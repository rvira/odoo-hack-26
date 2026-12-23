import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { EcoOrb3D } from '../components/Motion3D.jsx';

const ROLES = [
  {
    id: 'admin',
    label: 'Org Admin',
    detail: 'Acme Corp ESG workspace, goals, approvals, and reports',
  },
  {
    id: 'super',
    label: 'Super Admin',
    detail: 'Odoo platform view across all 4 organizations',
  },
  {
    id: 'employee',
    label: 'Employee',
    detail: 'Aditi at Acme Corp with challenges, XP, and rewards',
  },
];

export default function Login() {
  const { demoLogin } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('admin');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const selected = ROLES.find((r) => r.id === role) || ROLES[0];

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await demoLogin(role);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="aurora-mesh" aria-hidden="true">
        <span className="aurora-blob a1" />
        <span className="aurora-blob a2" />
        <span className="aurora-blob a3" />
      </div>
      <div className="login-card">
        <div className="login-orb-row">
          <div className="brandrow" style={{ marginBottom: 0 }}>
            <span className="logo">E</span>
            <span><b>EcoSphere</b><small>ESG Platform</small></span>
          </div>
          <EcoOrb3D size={60} />
        </div>
        <h1>Log in as</h1>
        <p className="sub">Choose a role to explore the live demo workspace.</p>
        {error && <p className="login-err">{error}</p>}
        <form onSubmit={submit}>
          <div className="role-list" role="radiogroup" aria-label="Demo role">
            {ROLES.map((item) => (
              <label key={item.id} className={`role-option${role === item.id ? ' active' : ''}`}>
                <input
                  type="radio"
                  name="role"
                  value={item.id}
                  checked={role === item.id}
                  onChange={() => setRole(item.id)}
                />
                <span>
                  <b>{item.label}</b>
                  <small>{item.detail}</small>
                </span>
              </label>
            ))}
          </div>
          <button className="btn pri" type="submit" disabled={busy} style={{ width: '100%', justifyContent: 'center' }}>
            {busy ? 'Entering demo…' : `Continue as ${selected.label}`}
          </button>
        </form>
        <p className="demo-hint">
          Public demo mode: pick any role above to view live data without entering a password.
        </p>
      </div>
    </div>
  );
}
