export type Task = {
  id: string;
  title: string;
  description?: string;
  createdAt: Date;
};

const globalForDb = globalThis as unknown as { tasks?: Task[] };

export const tasks: Task[] = (globalForDb.tasks ??= []);
