
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';
import { errMsg } from '../services/api';

export default function Register() {
  const { register } = useAuth();

  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: '',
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

    if (values.password.length < 8) {
      setError(
        'A senha precisa ter pelo menos 8 caracteres.'
      );
      return;
    }

    setBusy(true);

    try {
      await register(values);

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
          Nome completo
          <input
            required
            maxLength={150}
            autoComplete="name"
            value={values.name}
            onChange={handleChange('name')}
          />
        </label>

        <label>
          E-mail
          <input
            type="email"
            required
            maxLength={150}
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
            minLength={8}
            autoComplete="new-password"
            value={values.password}
            onChange={handleChange('password')}
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn" disabled={busy}>
          {busy ? 'Aguarde…' : 'Criar conta'}
        </button>

        <p className="muted">
          Já tem conta? <Link to="/login">Entrar</Link>
        </p>
      </form>
    </div>
  );
}
