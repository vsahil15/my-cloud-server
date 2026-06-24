import express from 'express';
import bcrypt from 'bcryptjs';
import { users } from '../models/user.model.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const normalizedUsername = username.trim().toLowerCase();
    if (!/^[a-z0-9]{3,20}$/.test(normalizedUsername)) {
      return res.status(400).json({ message: 'Username must be 3-20 alphanumeric characters.' });
    }
    if (password.length < 5) {
      return res.status(400).json({ message: 'Password must be at least 5 characters long.' });
    }

    const existingUser = await users.findOne({ username: normalizedUsername });
    if (existingUser) {
      return res.status(409).json({ message: 'Username already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new users({ username: normalizedUsername, password: hashedPassword });
    await newUser.save();

    req.session.user = { id: newUser._id.toString(), username: normalizedUsername };
    return res.status(201).json({ message: 'Registration successful.', user: req.session.user });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Registration failed.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const normalizedUsername = username.trim().toLowerCase();
    const user = await users.findOne({ username: normalizedUsername });
    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    req.session.user = { id: user._id.toString(), username: normalizedUsername };
    return res.json({ message: 'Login successful.', user: req.session.user });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Login failed.' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Logout failed.' });
    }
    res.clearCookie('connect.sid');
    return res.json({ message: 'Logged out.' });
  });
});

router.get('/session', (req, res) => {
  if (!req.session?.user) {
    return res.status(200).json({ user: null });
  }
  return res.json({ user: req.session.user });
});

export default router;
