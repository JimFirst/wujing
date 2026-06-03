import { Request, Response } from 'express';

export async function getHealth(_req: Request, res: Response) {
  res.json({
    code: 0,
    message: 'ok',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
    },
  });
}