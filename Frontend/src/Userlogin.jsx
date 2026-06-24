import React, { useState } from 'react';

function Userlogin() {
  const [mode, setMode] = useState('login');
  // Controlled inputs for login
  const [loginUserId, setLoginUserId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  // Controlled inputs for register
  const [registerUserId, setRegisterUserId] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [registerError, setRegisterError] = useState('');

  const handleLogin = (event) => {
    event.preventDefault();
    setLoginError('');
    const userId = loginUserId;
    const password = loginPassword;

    // Validation: userId exactly 5 alphanumeric characters, password at least 8 chars
    if (!/^[A-Za-z0-9]{5}$/.test(userId)) {
      setLoginError('User ID must be exactly 5 alphanumeric characters (no special characters).');
      return;
    }
    if (password.length < 8) {
      setLoginError('Password must be at least 8 characters.');
      return;
    }

    // Add your login logic here (e.g. call API)
    console.log('handleLogin', { userId, password });
  };

  const handleRegister = (event) => {
    event.preventDefault();
    setRegisterError('');
    const userId = registerUserId;
    const password = registerPassword;

    // Same validation rules for register
    if (!/^[A-Za-z0-9]{5}$/.test(userId)) {
      setRegisterError('User ID must be exactly 5 alphanumeric characters (no special characters).');
      return;
    }
    if (password.length < 8) {
      setRegisterError('Password must be at least 8 characters.');
      return;
    }

    // Add your register logic here (e.g. call API)
    console.log('handleRegister', { userId, password });

  };

  return (
    <div>
      {mode === 'login' ? (
        <div id="login">
          <h2>Login page</h2>
          {loginError && (
            <div style={{ color: 'red', marginBottom: 8 }}>{loginError}</div>
          )}
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="enter your user id"
              id="user_id"
              value={loginUserId}
              onChange={(e) => setLoginUserId(e.target.value)}
            />
            <input
              type="password"
              id="login_pass_verify"
              placeholder="enter your password"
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
          <h2>Register page</h2>
          {registerError && (
            <div style={{ color: 'red', marginBottom: 8 }}>{registerError}</div>
          )}
          <form onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="create a user id"
              id="newuser_id"
              value={registerUserId}
              onChange={(e) => setRegisterUserId(e.target.value)}
            />
            <input
              type="password"
              id="register_pass_verify"
              placeholder="create a password"
              value={registerPassword}
              onChange={(e) => setRegisterPassword(e.target.value)}
            />
            <button type="submit">Register</button>
          </form>
          <p>
            You have an account?{' '}
            <button type="button" onClick={() => setMode('login')}>
              Login here
            </button>
          </p>
        </div>
      )}
    </div>
  );
}

export default Userlogin;
