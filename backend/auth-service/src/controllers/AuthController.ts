import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../data-source';
import { Profile } from '../entities/Profile';
import { Result } from '../../../shared/utils/Result';

const jwtAny: any = jwt; // Relax type checks for jwt

function generateAccessToken(profile: Profile) {
  return jwtAny.sign({ id: profile.id, tenantId: profile.tenantId }, process.env.JWT_ACCESS_SECRET!, { expiresIn: process.env.JWT_ACCESS_EXPIRY || '24h' });
}

function generateRefreshToken(profile: Profile) {
  return jwtAny.sign({ id: profile.id, tenantId: profile.tenantId }, process.env.JWT_REFRESH_SECRET!, { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' });
}

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const { email, password, firstName, lastName, tenantId } = req.body;
      if (!email || !password || !tenantId) {
        return res.status(400).json(Result.fail('Missing required fields'));
      }

      // Basic password strength
      if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
        return res.status(400).json(Result.fail({ code: 'VALIDATION_ERROR', message: 'Password does not meet strength requirements' }));
      }

      const repo = AppDataSource.getRepository(Profile);
      const existing = await repo.findOne({ where: { email, tenantId } as any });
      if (existing) {
        return res.status(409).json(Result.fail({ code: 'CONFLICT_ERROR', message: 'Email already exists' }));
      }

      const passwordHash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS || '10', 10));
      const profile = repo.create({ email, passwordHash, firstName, lastName, tenantId });
      await repo.save(profile);

      const accessToken = generateAccessToken(profile);
      const refreshToken = generateRefreshToken(profile);

      const userResponse = { id: profile.id, email: profile.email, firstName: profile.firstName, lastName: profile.lastName, tenantId: profile.tenantId };

      return res.status(201).json(Result.ok({ user: userResponse, tokens: { accessToken, refreshToken } }));
    } catch (error) {
      return res.status(500).json(Result.fail('Internal server error'));
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, password, tenantId } = req.body;
      if (!email || !password || !tenantId) {
        return res.status(400).json(Result.fail('Missing required fields'));
      }

      const repo = AppDataSource.getRepository(Profile);
      const profile = await repo.createQueryBuilder('profile')
        .addSelect('profile.passwordHash')
        .where('profile.email = :email', { email })
        .andWhere('profile.tenant_id = :tenantId', { tenantId })
        .getOne();

      if (!profile) return res.status(401).json(Result.fail({ code: 'AUTHENTICATION_ERROR', message: 'Authentication failed' }));

      if ((profile as any).isLocked && typeof (profile as any).isLocked === 'function' ? (profile as any).isLocked() : profile.lockedUntil && profile.lockedUntil > new Date()) {
        return res.status(401).json(Result.fail({ code: 'AUTHENTICATION_ERROR', message: 'Account locked' }));
      }

      const ok = await bcrypt.compare(password, profile.passwordHash);
      if (!ok) {
        profile.recordFailedAttempt?.();
        await repo.save(profile);
        return res.status(401).json(Result.fail({ code: 'AUTHENTICATION_ERROR', message: 'Authentication failed' }));
      }

      profile.recordSuccessfulLogin?.();
      await repo.save(profile);

      const accessToken = generateAccessToken(profile);
      const refreshToken = generateRefreshToken(profile);

      const userResponse = { id: profile.id, email: profile.email, firstName: profile.firstName, lastName: profile.lastName, tenantId: profile.tenantId };

      return res.json(Result.ok({ user: userResponse, tokens: { accessToken, refreshToken } }));
    } catch (error) {
      return res.status(500).json(Result.fail('Internal server error'));
    }
  }

  // Minimal implementations / stubs for routes expected by app.ts
  async refreshToken(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) return res.status(400).json(Result.fail('Missing refresh token'));
      let payload: any;
      try { payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!); } catch (e) {
        return res.status(401).json(Result.fail('Invalid token'));
      }
      const repo = AppDataSource.getRepository(Profile);
      const profile = await repo.findOne({ where: { id: payload.id } as any });
      if (!profile) return res.status(401).json(Result.fail('Invalid token'));
      const newAccess = generateAccessToken(profile);
      const newRefresh = generateRefreshToken(profile);
      return res.json({ accessToken: newAccess, refreshToken: newRefresh });
    } catch (error) {
      return res.status(500).json(Result.fail('Internal server error'));
    }
  }

  async forgotPassword(req: Request, res: Response) { return res.status(501).json(Result.fail('Not implemented')); }
  async resetPassword(req: Request, res: Response) { return res.status(501).json(Result.fail('Not implemented')); }
  async verifyMfa(req: Request, res: Response) { return res.status(501).json(Result.fail('Not implemented')); }
  async logout(req: Request, res: Response) { return res.status(200).json(Result.ok({})); }
  async getProfile(req: Request, res: Response) {
    try {
      const auth = (req.headers.authorization || '').replace('Bearer ', '');
      if (!auth) return res.status(401).json(Result.fail('Unauthorized'));
      let payload: any;
      try { payload = jwt.verify(auth, process.env.JWT_ACCESS_SECRET!); } catch (e) { return res.status(401).json(Result.fail('Unauthorized')); }
      const repo = AppDataSource.getRepository(Profile);
      const profile = await repo.findOne({ where: { id: payload.id } as any });
      if (!profile) return res.status(404).json(Result.fail('Not found'));
      const userResponse = { id: profile.id, email: profile.email, tenantId: profile.tenantId, firstName: profile.firstName, lastName: profile.lastName };
      return res.json(userResponse);
    } catch (error) {
      return res.status(500).json(Result.fail('Internal server error'));
    }
  }

  async setupMfa(req: Request, res: Response) { return res.status(501).json(Result.fail('Not implemented')); }
  async disableMfa(req: Request, res: Response) { return res.status(501).json(Result.fail('Not implemented')); }
  async createApiKey(req: Request, res: Response) { return res.status(501).json(Result.fail('Not implemented')); }
  async getApiKeys(req: Request, res: Response) { return res.status(501).json(Result.fail('Not implemented')); }
  async revokeApiKey(req: Request, res: Response) { return res.status(501).json(Result.fail('Not implemented')); }
}
