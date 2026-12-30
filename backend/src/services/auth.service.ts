import bcrypt from 'bcryptjs';
import { userRepository } from '../repositories/user.repository';
import { generateToken, JwtPayload } from '../config/jwt';
import { IUser } from '../models/user.model';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class AuthService {
  async register(name: unknown, email: unknown, password: unknown) {
    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      throw new Error('Name, email, and password are required.');
    }

    const cleanName = name.trim();
    const cleanEmail = email.toLowerCase().trim();

    if (!cleanName || !cleanEmail || !password) {
      throw new Error('Name, email, and password are required.');
    }

    if (cleanName.length < 2 || cleanName.length > 100) {
      throw new Error('Name must be between 2 and 100 characters.');
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      throw new Error('Invalid email address format.');
    }

    if (password.length < 6 || password.length > 128) {
      throw new Error('Password must be between 6 and 128 characters in length.');
    }

    const existingUser = await userRepository.findByEmail(cleanEmail);
    if (existingUser) {
      throw new Error('An account with this email address already exists.');
    }

    // Hash password with bcrypt
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await userRepository.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      role: 'USER',
      favoriteColors: [],
      favoritePatterns: [],
    });

    const payload: JwtPayload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const token = generateToken(payload);

    return {
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        favoriteColors: user.favoriteColors,
        favoritePatterns: user.favoritePatterns,
        createdAt: user.createdAt,
      },
    };
  }

  async login(email: unknown, password: unknown) {
    if (typeof email !== 'string' || typeof password !== 'string') {
      throw new Error('Email and password are required.');
    }

    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail || !password) {
      throw new Error('Email and password are required.');
    }

    const user = await userRepository.findByEmail(cleanEmail);
    if (!user) {
      throw new Error('Invalid email or password.');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password.');
    }

    const payload: JwtPayload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const token = generateToken(payload);

    return {
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        favoriteColors: user.favoriteColors,
        favoritePatterns: user.favoritePatterns,
        createdAt: user.createdAt,
      },
    };
  }

  async getMe(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found.');
    }
    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      favoriteColors: user.favoriteColors,
      favoritePatterns: user.favoritePatterns,
      createdAt: user.createdAt,
    };
  }
}

export const authService = new AuthService();
