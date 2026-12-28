import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma';

if (!process.env.BETTER_AUTH_SECRET) {
  throw new Error('BETTER_AUTH_SECRET is not set. Generate one with: openssl rand -base64 32');
}

export const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
export const CLIENT_IP_HEADER = 'x-client-ip'; // set in app.ts

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || `http://localhost:${process.env.PORT || 5000}`,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [FRONTEND_URL],
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 72, // bcrypt ignores everything after 72 bytes
    // bcrypt instead of the default scrypt, so accounts created before Better Auth can still log in
    password: {
      hash: (password) => bcrypt.hash(password, 10),
      verify: ({ hash, password }) => bcrypt.compare(password, hash),
    },
  },
  user: {
    additionalFields: {
      storageUsed: { type: 'number', required: false, defaultValue: 0, input: false },
    },
  },
  // Keep a signed copy of the session in a cookie so most requests skip the database.
  // Trade-off: a session revoked elsewhere can stay valid for up to 5 minutes.
  session: { cookieCache: { enabled: true, maxAge: 5 * 60 } },
  // On by default only when NODE_ENV=production; sign-in is limited to 3 tries per 10 seconds per IP
  rateLimit: { enabled: true },
  advanced: { ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] } },
});
