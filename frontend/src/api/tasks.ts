import {apiFetch} from "@/api/api.ts";

export interface Task {
    id: string;
    title: string;
    status: string;
    createdAt: string;
    expireAt: string;
    subtasks: Subtask[];
    pinned: boolean;
}

export interface Page {
    totalPages: number;
}

export interface Subtask {
    id: string;
    title: string;
    status: string;
    createdAt: string;
}

export const TaskAPI = {
    getTasks(
        page: number = 0,
        size: number = 5,
        sortField: string = "createdAt",
        sortOrder: string = "desc",
        title: string = null,
        status: string = null,
    ): Promise<{
        content: Task[];
        page: Page;
    }> {
        const params = new URLSearchParams({
            page: page.toString(),
            size: size.toString(),
        });

        // два поля сортировки
        const sortParams = [`pinned,desc`, `${sortField},${sortOrder}`];
        sortParams.forEach(s => params.append("sort", s));

        if (title) params.append("title", title);
        if (status) params.append("status", status);

        return apiFetch<{ content: Task[]; page: Page }>(`/task?${params.toString()}`);
    },

    getTasksCount(): Promise<{ count: number; completed: number }> {
        return apiFetch<{ count: number; completed: number }>(`/task/count`, {method: 'GET'})
            .then(res => ({count: res.count, completed: res.completed}));
    },

    createGroup(title: string, expireAt: string): Promise<Task> {
        return apiFetch<Task>(`/task`, {method: 'POST', body: JSON.stringify({title, expireAt})});
    },

    createSubtask(parent: string, title: string): Promise<Subtask> {
        return apiFetch<Task>(`/task/${parent}/sub`, {method: 'POST', body: JSON.stringify({title})});
    },

    togglePin(id: string): Promise<Task> {
        return apiFetch<Task>(`/task/${id}/togglePin`, {method: 'POST'});
    },

    updateTask(id: string, title: string): Promise<Task> {
        return apiFetch<Task>(`/task/${id}`, {method: 'PATCH', body: JSON.stringify({title})});
    },

    changeStatus(id: string, status: string): Promise<Task> {
        return apiFetch<Task>(`/task/${id}/status`, {method: 'PATCH', body: JSON.stringify({status})});
    },

    deleteTask(id: string): Promise<void> {
        return apiFetch<void>(`/task/${id}`, {method: 'DELETE'});
    }
}