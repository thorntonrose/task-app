import { Request } from 'express';

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'user' | 'admin';
}

export interface Task {
  id: string;
  title: string;
  details: string;
  creator: string; // user id
  creatorName: string;
  completed: boolean;
  createdAt: string;
  order: number;
}

export interface AuthRequest extends Request {
  user?: User;
}
