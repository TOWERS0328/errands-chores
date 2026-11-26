export type Priority = 'high' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'completed';

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: TaskStatus;
  tags: Tag[];
  dueDate?: string; // ISO string
  completed: boolean;
  completedAt?: string; // ISO string
  photos: string[]; // data URLs (JPEG comprimido)
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}
