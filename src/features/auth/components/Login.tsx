import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../../lib/supabaseClient';
import './Login.css';

import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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

      if (error) {
        throw error;
      }

      navigate('/dashboard');
    } catch (error: any) {
      setError(error.message || 'Ocorreu um erro ao fazer login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-content-wrapper">
        <div className="login-left">
          <img src="/imgs/logo.svg" alt="Logo" className="login-logo" style={{ marginBottom: '2rem', height: '40px' }} />
          <h1 className="login-title">Acesse sua conta de<br />forma facilitada</h1>

          <form onSubmit={handleLogin} className="login-form">
            {error && <div className="error-message">{error}</div>}

            <div className="input-group">
              <label htmlFor="email">E-mail</label>
              <input
                type="email"
                id="email"
                placeholder="exemplo@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="password">Senha</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="login-submit-btn" disabled={loading}>
              {loading ? 'Acessando...' : 'Acessar agora'}
            </button>

            <div style={{ marginTop: '20px', textAlign: 'center' }}>
              <Link to="/register" style={{ color: '#fff', fontSize: '14px', textDecoration: 'underline' }}>
                Criar conta
              </Link>
            </div>
          </form>
        </div>

        <div className="login-right">
          <div className="image-container">
            <img
              src="/imgs/img-capa-login.png"
              alt="Workspace"
              className="login-image"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
