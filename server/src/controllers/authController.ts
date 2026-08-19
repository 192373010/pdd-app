import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../utils/db';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { GamificationEngine } from '../services/gamificationEngine';

export const register = async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, password, country, avatarUrl } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Name, email, and password are required.' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() }
    });

    if (existingUser) {
      return res.status(409).json({ success: false, error: 'An account with this email already exists.' });
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        country: country || 'Global',
        avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
        ecoPoints: 50, // Welcome bonus!
        level: 'Seed',
        role: email.toLowerCase().includes('admin') ? 'ADMIN' : 'USER'
      }
    });

    // Create welcome point transaction
    await prisma.pointTransaction.create({
      data: {
        userId: user.id,
        amount: 50,
        type: 'BONUS',
        description: '🌱 Welcome to EcoTrack! Bonus points awarded.',
        balanceAfter: 50
      }
    });

    // Create welcome notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: '🌱 Welcome to EcoTrack!',
        message: 'You have been awarded 50 bonus Eco Points to kickstart your journey. Start tracking your activities today!',
        type: 'POINTS',
        link: '/track'
      }
    });

    const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Unknown';

    // Record initial login in LoginHistory
    await prisma.loginHistory.create({
      data: {
        userId: user.id,
        ipAddress: typeof ipAddress === 'string' ? ipAddress.split(',')[0].trim() : '127.0.0.1',
        userAgent: typeof userAgent === 'string' ? userAgent.substring(0, 255) : 'Unknown',
        status: 'SUCCESS'
      }
    });

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    const levelInfo = GamificationEngine.getLevelInfo(user.ecoPoints);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        country: user.country,
        avatarUrl: user.avatarUrl,
        role: user.role,
        ecoPoints: user.ecoPoints,
        totalCo2Emitted: user.totalCo2Emitted,
        totalCo2Saved: user.totalCo2Saved,
        streakDays: user.streakDays,
        lastLoginAt: user.lastLoginAt,
        levelInfo
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Registration failed' });
  }
};

export const login = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() }
    });

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Unknown';

    // Update user login timestamp & active date
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        lastActiveDate: new Date(),
        lastLoginAt: new Date()
      }
    });

    // Store login session history
    await prisma.loginHistory.create({
      data: {
        userId: user.id,
        ipAddress: typeof ipAddress === 'string' ? ipAddress.split(',')[0].trim() : '127.0.0.1',
        userAgent: typeof userAgent === 'string' ? userAgent.substring(0, 255) : 'Unknown',
        status: 'SUCCESS'
      }
    });

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    const levelInfo = GamificationEngine.getLevelInfo(updatedUser.ecoPoints);

    res.json({
      success: true,
      token,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        country: updatedUser.country,
        avatarUrl: updatedUser.avatarUrl,
        role: updatedUser.role,
        ecoPoints: updatedUser.ecoPoints,
        totalCo2Emitted: updatedUser.totalCo2Emitted,
        totalCo2Saved: updatedUser.totalCo2Saved,
        streakDays: updatedUser.streakDays,
        lastLoginAt: updatedUser.lastLoginAt,
        levelInfo
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Login failed' });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        country: true,
        avatarUrl: true,
        role: true,
        ecoPoints: true,
        totalCo2Emitted: true,
        totalCo2Saved: true,
        level: true,
        streakDays: true,
        lastLoginAt: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const levelInfo = GamificationEngine.getLevelInfo(user.ecoPoints);

    res.json({
      success: true,
      user: {
        ...user,
        levelInfo
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getLoginHistory = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const history = await prisma.loginHistory.findMany({
      where: { userId },
      orderBy: { loginAt: 'desc' },
      take: 10
    });

    res.json({
      success: true,
      history
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { name, country, avatarUrl } = req.body;

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name && { name: name.trim() }),
        ...(country && { country: country.trim() }),
        ...(avatarUrl && { avatarUrl })
      }
    });

    const levelInfo = GamificationEngine.getLevelInfo(user.ecoPoints);

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        country: user.country,
        avatarUrl: user.avatarUrl,
        role: user.role,
        ecoPoints: user.ecoPoints,
        totalCo2Emitted: user.totalCo2Emitted,
        totalCo2Saved: user.totalCo2Saved,
        lastLoginAt: user.lastLoginAt,
        levelInfo
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
