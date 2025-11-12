import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/api/auth';
import { usersApi } from '@/api/users';
import { useAuthStore } from '@/store/authStore';
import { signalingService } from '@/services/SignalingService';
import { mapCurrentUserDtoToExtendedUserInfo } from '@/utils/mappers';
import './LoginPage.css';

export const LoginPage = () => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Login
      const { authToken } = await authApi.login({ login, password });

      // Get current user info
      const { user } = await usersApi.getCurrentUser();

      // Map new DTO structure to ExtendedUserInfo
      const mappedUser = mapCurrentUserDtoToExtendedUserInfo(user);

      // Save to store
      setAuth(authToken, mappedUser);

      // Connect to signaling server
      await signalingService.connect(authToken);

      // Navigate to home
      navigate('/');
    } catch (err: any) {
      console.error('Login failed:', err);
      setError(err.response?.data?.message || 'Ошибка входа. Проверьте логин и пароль.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1 className="login-logo">ИТМО</h1>
          <h2 className="login-title">ItmoCalls</h2>
          <p className="login-subtitle">Видеозвонки для студентов ИТМО</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login">ITMO ID</label>
            <input
              id="login"
              type="text"
              className="input"
              placeholder="337031"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="form-checkbox">
            <input
              id="remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <label htmlFor="remember">Запомнить меня</label>
          </div>

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? 'Вход...' : 'Вход'}
          </button>

          <div className="login-footer">
            <a href="#" className="link">Забыли пароль?</a>
          </div>
        </form>
      </div>
    </div>
  );
};

