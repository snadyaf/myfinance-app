
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';
import { errMsg } from '../services/api';

export default function Login() {
  const { login } = useAuth();

  const navigate = useNavigate();

  const [values, setValues] = useState({
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (field) => (event) => {
    setValues((current) => ({
      ...current,
      [field]: event.target.value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setBusy(true);

    try {
      await login(values.email, values.password);

      navigate('/', { replace: true });

    } catch (err) {
      setError(errMsg(err));

    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <form className="card form" onSubmit={handleSubmit}>
        <h1>MyFinance</h1>

        <p className="muted">
          Sua vida financeira organizada em um só lugar.
        </p>

        <label>
          E-mail
          <input
            type="email"
            required
            autoComplete="email"
            value={values.email}
            onChange={handleChange('email')}
          />
        </label>

        <label>
          Senha
          <input
            type="password"
            required
            autoComplete="current-password"
            value={values.password}
            onChange={handleChange('password')}
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn" disabled={busy}>
          {busy ? 'Aguarde…' : 'Entrar'}
        </button>

        <p className="muted">
          Novo por aqui? <Link to="/register">Criar conta</Link>
        </p>
      </form>
    </div>
  );
}
