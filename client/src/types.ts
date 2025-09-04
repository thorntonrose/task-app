export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

export interface Task {
  id: string;
  title: string;
  details: string;
  creator: string;
  creatorName: string;
  completed: boolean;
  createdAt: string;
  order: number;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

export interface LoginResponse {
  token: string;
  user: User;
}
