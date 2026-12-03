import jwt from 'jsonwebtoken';
import process from 'node:process';
import User from '../models/User.js';

const issueToken = (user) => jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email || '') || !password || password.length < 8) {
      return res.status(400).json({ message: 'Name, valid email, and password (8+ characters) are required' });
    }
    if (await User.exists({ email: email.toLowerCase() })) return res.status(409).json({ message: 'Email is already registered' });
    const user = new User({ name, email });
    await user.setPassword(password);
    await user.save();
    return res.status(201).json({ token: issueToken(user), user: publicUser(user) });
  } catch (error) { return next(error); }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.verifyPassword(password))) return res.status(401).json({ message: 'Email or password is incorrect' });
    return res.status(200).json({ token: issueToken(user), user: publicUser(user) });
  } catch (error) { return next(error); }
};

export const currentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('name email');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user: publicUser(user) });
  } catch (error) { return next(error); }
};
