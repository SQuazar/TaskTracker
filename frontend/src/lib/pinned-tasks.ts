const PINNED_TASKS_KEY = 'pinned-tasks';

export const PinnedTasksService = {
  getPinnedTasks(): string[] {
    const stored = localStorage.getItem(PINNED_TASKS_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  isPinned(taskId: string): boolean {
    return this.getPinnedTasks().includes(taskId);
  },

  togglePin(taskId: string): void {
    const pinned = this.getPinnedTasks();
    if (pinned.includes(taskId)) {
      const filtered = pinned.filter(id => id !== taskId);
      localStorage.setItem(PINNED_TASKS_KEY, JSON.stringify(filtered));
    } else {
      pinned.push(taskId);
      localStorage.setItem(PINNED_TASKS_KEY, JSON.stringify(pinned));
    }
  }
};
