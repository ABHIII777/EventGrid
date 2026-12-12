import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { AppError } from '../utils/errors.js';
import { getJwtSecret } from '../middleware/auth.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

/**
 * Register a new user account, hashing the password and issuing a JWT.
 */
export async function registerUser({ name, email, password, role }) {
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!trimmedName || !EMAIL_REGEX.test(normalizedEmail) || typeof password !== 'string' || password.length < 6) {
    throw new AppError(
      'Valid name, email, and password (at least 6 characters) are required',
      400
    );
  }

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  if (existing.length > 0) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const assignedRole = role === 'admin' ? 'admin' : 'user';

  const [created] = await db
    .insert(users)
    .values({
      name: trimmedName,
      email: normalizedEmail,
      passwordHash,
      role: assignedRole,
    })
    .returning();

  const user = sanitizeUser(created);
  const token = signToken(user);
  return { user, token };
}

/**
 * Authenticate an existing user by email and password and return a JWT.
 */
export async function loginUser({ email, password }) {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!normalizedEmail || typeof password !== 'string' || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const [found] = await db
    .select()
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  if (!found) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await bcrypt.compare(password, found.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const user = sanitizeUser(found);
  const token = signToken(user);
  return { user, token };
}
