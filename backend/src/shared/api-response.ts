import type { Response } from 'express';

export interface ApiSuccess<T = unknown> {
  success: true;
  message: string;
  data?: T;
}

export interface ApiError {
  success: false;
  message: string;
  code?: string;
}

export function sendJson<T>(res: Response, status: number, body: ApiSuccess<T>) {
  return res.status(status).json(body);
}

export function sendError(res: Response, status: number, body: ApiError) {
  return res.status(status).json(body);
}
