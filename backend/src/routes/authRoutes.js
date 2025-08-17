import express from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { Login } from '../models/Login.js';
import rateLimit from 'express-rate-limit';

export const authRouter = express.Router();

// Rate limit login attempts to reduce brute force
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts, please try again later.' },
});

authRouter.post(
  '/login',
  loginLimiter,
  [body('username').notEmpty(), body('password').notEmpty()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });
    const { username, password } = req.body;
    const user = await Login.findOne({ f_userName: username });
    if (!user)
      return res.status(401).json({ message: 'Invalid login details' });
    const match = await user.comparePassword(password);
    if (!match)
      return res.status(401).json({ message: 'Invalid login details' });
    const token = jwt.sign(
      { id: user._id, username: user.f_userName },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1h' }
    );
    res.json({ token, username: user.f_userName });
  }
);
