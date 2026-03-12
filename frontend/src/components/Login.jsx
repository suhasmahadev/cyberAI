import React, { useState } from 'react';
import { ShieldCheck, ArrowRight } from 'lucide-react';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate auth
    setTimeout(() => {
      onLogin(username);
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="auth-container">
      <div className="glass-card" style={{ padding: '3rem', width: '100%', maxWidth: '450px', textAlign: 'center', animation: 'scaleIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem', color: 'var(--primary)' }}>
          <ShieldCheck size={56} />
        </div>
        <h2 className="auth-title" style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--text-main)', fontWeight: '800' }}>CyberAI <span style={{fontWeight:300}}>Login</span></h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          Sign in to analyze Instagram comments and monitor abusive behavior.
        </p>
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="label">Username</label>
            <input 
              type="text" 
              className="input" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label className="label">Password</label>
            <input 
              type="password" 
              className="input" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-glow" disabled={isLoading}>
            {isLoading ? <span className="loader"></span> : (
              <>
                Access System <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
