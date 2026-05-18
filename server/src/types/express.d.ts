import { Request } from 'express';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: 'patient' | 'admin';
      };
      doctor?: {
        id: string;
      };
    }
  }
}
