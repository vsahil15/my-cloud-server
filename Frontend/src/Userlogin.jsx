import React, { useEffect, useState } from 'react';
import API from './api/axios';
import App from './App';

function Userlogin() {
  const [mode, setMode] = useState('login');
  const [loginUserId, setLoginUserId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerUserId, setRegisterUserId] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [user, setUser] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await API.get('/api/v1/auth/session');
        if (response.data?.user) {
          setUser(response.data.user);
        }
      } catch (error) {
        console.log('Session check failed', error);
      } finally {
        setLoadingSession(false);
      }
    };
    checkSession();
  }, []);

  const validateUserId = (value) => /^[A-Za-z0-9]{3,20}$/.test(value);

  const handleLogin = async (event) => {
    event.preventDefault();
    setAuthError('');
    setStatusMsg('');

    const username = loginUserId.trim().toLowerCase();
    const password = loginPassword;

    if (!validateUserId(username)) {
      setAuthError('Username must be 3-20 alphanumeric characters.');
      return;
    }
    if (password.length < 5) {
      setAuthError('Password must be at least 5 characters.');
      return;
    }

    try {
      const response = await API.post('/api/v1/auth/login', {
        username,
        password,
      });
      setUser(response.data.user);
      setStatusMsg('Login successful. You can now upload files.');
    } catch (error) {
      setAuthError(error.response?.data?.message || 'Login failed.');
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setAuthError('');
    setStatusMsg('');

    const username = registerUserId.trim().toLowerCase();
    const password = registerPassword;

    if (!validateUserId(username)) {
      setAuthError('Username must be 3-20 alphanumeric characters.');
      return;
    }
    if (password.length < 5) {
      setAuthError('Password must be at least 5 characters.');
      return;
    }

    try {
      const response = await API.post('/api/v1/auth/register', {
        username,
        password,
      });
      setUser(response.data.user);
      setStatusMsg('Registration successful. You are now logged in.');
    } catch (error) {
      setAuthError(error.response?.data?.message || 'Registration failed.');
    }
  };

  const handleLogout = async () => {
    try {
      await API.post('/api/v1/auth/logout');
    } catch (error) {
      console.log('Logout error', error);
    }
    setUser(null);
    setMode('login');
    setStatusMsg('Logged out.');
  };

  if (loadingSession) {
    return <div>Checking login session...</div>;
  }

  if (user) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Welcome, {user.username}</h2>
          <button onClick={handleLogout}>Logout</button>
        </div>
        {statusMsg && <div style={{ color: '#555' }}>{statusMsg}</div>}
        <App user={user} />
      </div>
    );
  }

  return (
    <div>
      {mode === 'login' ? (
        <div id="login">
          <h2>Login</h2>
          {authError && <div style={{ color: 'red', marginBottom: 8 }}>{authError}</div>}
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Username"
              id="user_id"
              value={loginUserId}
              onChange={(e) => setLoginUserId(e.target.value)}
            />
            <input
              type="password"
              id="login_pass_verify"
              placeholder="Password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
            />
            <button type="submit">Login</button>
          </form>
          <p>
            Don't have an account?{' '}
            <button type="button" onClick={() => setMode('register')}>
              Register here
            </button>
          </p>
        </div>
      ) : (
        <div id="register">
          <h2>Register</h2>
          {authError && <div style={{ color: 'red', marginBottom: 8 }}>{authError}</div>}
          <form onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="Create username"
              id="newuser_id"
              value={registerUserId}
              onChange={(e) => setRegisterUserId(e.target.value)}
            />
            <input
              type="password"
              id="register_pass_verify"
              placeholder="Create password"
              value={registerPassword}
              onChange={(e) => setRegisterPassword(e.target.value)}
            />
            <button type="submit">Register</button>
          </form>
          <p>
            Already have an account?{' '}
            <button type="button" onClick={() => setMode('login')}>
              Login here
            </button>
          </p>
        </div>
      )}
      {statusMsg && <div style={{ color: '#555', marginTop: 12 }}>{statusMsg}</div>}
    </div>
  );
}

export default Userlogin;
