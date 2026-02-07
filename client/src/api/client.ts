import { AuthResponse, Project, Task, User } from '../types';

const API_BASE = '/api';

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
}

async function apiFetch<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.message || 'An error occurred');
  }

  return data as T;
}

// Auth endpoints
export async function login(email: string, password: string): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function register(
  email: string,
  name: string,
  password: string
): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, name, password }),
  });
}

export async function getMe(): Promise<User> {
  const data = await apiFetch<{ user: User }>('/auth/me');
  return data.user;
}

// Project endpoints — backend wraps responses in { project(s): ... }
export async function getProjects(): Promise<Project[]> {
  const data = await apiFetch<{ projects: Project[] }>('/projects');
  return data.projects;
}

export async function getProject(id: number): Promise<Project> {
  const data = await apiFetch<{ project: Project }>(`/projects/${id}`);
  return data.project;
}

export async function createProject(
  title: string,
  description?: string
): Promise<Project> {
  const data = await apiFetch<{ project: Project }>('/projects', {
    method: 'POST',
    body: JSON.stringify({ title, description: description || null }),
  });
  return data.project;
}

export async function updateProject(
  id: number,
  title: string,
  description?: string
): Promise<Project> {
  const data = await apiFetch<{ project: Project }>(`/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ title, description: description || null }),
  });
  return data.project;
}

export async function deleteProject(id: number): Promise<void> {
  await apiFetch<{ message: string }>(`/projects/${id}`, {
    method: 'DELETE',
  });
}

// Task endpoints — backend wraps responses in { task(s): ... }
export async function getTasksByProject(projectId: number): Promise<Task[]> {
  const data = await apiFetch<{ tasks: Task[] }>(`/tasks/project/${projectId}`);
  return data.tasks;
}

export async function createTask(
  title: string,
  projectId: number,
  description?: string,
  status: 'todo' | 'in_progress' | 'done' = 'todo',
  priority: 'low' | 'medium' | 'high' = 'medium',
  dueDate?: string
): Promise<Task> {
  const data = await apiFetch<{ task: Task }>('/tasks', {
    method: 'POST',
    body: JSON.stringify({
      title,
      description: description || null,
      status,
      priority,
      projectId,
      dueDate: dueDate || null,
    }),
  });
  return data.task;
}

export async function updateTask(
  id: number,
  title?: string,
  description?: string,
  status?: 'todo' | 'in_progress' | 'done',
  priority?: 'low' | 'medium' | 'high',
  dueDate?: string
): Promise<Task> {
  const body: Record<string, any> = {};
  if (title !== undefined) body.title = title;
  if (description !== undefined) body.description = description || null;
  if (status !== undefined) body.status = status;
  if (priority !== undefined) body.priority = priority;
  if (dueDate !== undefined) body.dueDate = dueDate || null;

  const data = await apiFetch<{ task: Task }>(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
  return data.task;
}

export async function deleteTask(id: number): Promise<void> {
  await apiFetch<{ message: string }>(`/tasks/${id}`, {
    method: 'DELETE',
  });
}
