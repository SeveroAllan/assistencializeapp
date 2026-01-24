import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../../lib/supabaseClient';
import './LoginNew.css';
import { useAuth } from '../context/AuthContext';
import BrowserShell from '../../../components/BrowserShell';

const Login = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (session) {
      navigate('/dashboard');
    }
  }, [session, navigate]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (error) throw error;
      navigate('/dashboard');
    } catch (error: any) {
      setError(error.message || 'Ocorreu um erro ao fazer login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BrowserShell activeTabTitle="Fazer o login">
      <div className="login-page-container" style={{ background: 'transparent', height: 'auto', minHeight: 'auto', padding: 0 }}>
        <div className="login-content">
          <h1 className="login-head-title">Faça o login</h1>
          <p className="login-head-subtitle">Acesse sua conta para gerenciar seus perfis.</p>

          <form onSubmit={handleLogin} className="login-form-new">
            {error && <div style={{ color: '#ef4444', fontSize: '12px', marginBottom: '12px' }}>{error}</div>}

            <div className="login-input-group">
              <input
                type="email"
                className="login-input-field"
                placeholder="E-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="login-input-group">
              <input
                type={showPassword ? "text" : "password"}
                className="login-input-field"
                placeholder="Senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-eye-icon"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                )}
              </button>
            </div>

            <Link to="/forgot-password" className="forgot-password-link">Esqueci a minha senha</Link>

            <button type="submit" className="login-btn-primary" disabled={loading || !email || !password}>
              {loading ? 'Entrando...' : 'Entrar agora'}
            </button>

            <div className="divider-or">ou</div>

            <button type="button" className="google-login-btn">
              <span style={{ fontWeight: 800, fontSize: '16px', marginRight: '4px' }}>G</span> Entrar com Google
            </button>

            <div className="create-account-text">
              Não tem uma conta?
              <Link to="/register">Criar agora</Link>
            </div>
          </form>
        </div>
      </div>
    </BrowserShell>
  );
};

export default Login;
