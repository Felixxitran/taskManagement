export interface User {
  id: number;
  email: string;
  name: string;
  createdAt: string;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  projectId: number;
}

export interface Project {
  id: number;
  title: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  userId: number;
  tasks?: Task[];
  _count?: {
    tasks: number;
  };
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiError {
  message: string;
}
