import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db/index.js';

const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { password } = req.body || {};
  if (typeof password !== 'string' || password.length === 0) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }

  const agent = db.prepare('SELECT * FROM agents WHERE username = ?').get('agent');
  if (!agent || !bcrypt.compareSync(password, agent.passwordHash)) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }

  const token = jwt.sign({ sub: agent.id, username: agent.username }, process.env.JWT_SECRET, { expiresIn: '12h' });
  res.json({ token });
});

export default router;
