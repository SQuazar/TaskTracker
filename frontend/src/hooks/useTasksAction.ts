import {useMutation, useQueryClient} from "@tanstack/react-query";
import {TaskAPI} from "@/api/tasks.ts";
import {ApiError} from "@/api/api.ts";
import {useToast} from "@/hooks/use-toast.ts";

export const useCreateTask = () => {
    const qc = useQueryClient();
    const {toast} = useToast();
    return useMutation({
        mutationFn: (data: CreateTaskDto) =>
            TaskAPI.createGroup(data.title, data.expireAt),
        onSuccess: () => qc.invalidateQueries({queryKey: ["tasks"]}),
        onError: (e) => {
            if (e instanceof ApiError) {
                toast({
                    title: 'Ошибка!',
                    description: `(${e.code}) Не удалось создать задачу: ${e.message}`,
                })
            }
        }
    })
}

export const useCreateSubtask = () => {
    const qc = useQueryClient();
    const {toast} = useToast();
    return useMutation({
        mutationFn: (data: CreateSubtaskDto) =>
            TaskAPI.createSubtask(data.parent, data.title),
        onSuccess: () => qc.invalidateQueries({queryKey: ["tasks"]}),
        onError: (e) => {
            if (e instanceof ApiError) {
                toast({
                    title: 'Ошибка!',
                    description: `(${e.code}) Не удалось создать подзадачу: ${e.message}`,
                })
            }
        }
    })
}

export const useTogglePinTask = () => {
    const qc = useQueryClient();
    const {toast} = useToast();
    return useMutation({
        mutationFn: (data: {id: string}) =>
            TaskAPI.togglePin(data.id),
        onSuccess: () => qc.invalidateQueries({queryKey: ["tasks"]}),
        onError: (e) => {
            if (e instanceof ApiError) {
                toast({
                    title: 'Ошибка!',
                    description: `(${e.code}) Не удалось закрепить задачу: ${e.message}`,
                })
            }
        }
    })
}

export const useUpdateTask = () => {
    const qc = useQueryClient();
    const {toast} = useToast();
    return useMutation({
        mutationFn: (data: UpdateTaskTitleDto) =>
            TaskAPI.updateTask(data.id, data.title),
        onSuccess: () => qc.invalidateQueries({queryKey: ["tasks"]}),
        onError: (e) => {
            if (e instanceof ApiError) {
                toast({
                    title: 'Ошибка!',
                    description: `(${e.code}) Не удалось обновить задачу: ${e.message}`,
                })
            }
        }
    })
}

export const useChangeTaskStatus = () => {
    const qc = useQueryClient();
    const {toast} = useToast();
    return useMutation({
        mutationFn: (data: ChangeSubtaskStatusDto) =>
            TaskAPI.changeStatus(data.id, data.status),
        onSuccess: () => qc.invalidateQueries({queryKey: ["tasks"]}),
        onError: (e) => {
            if (e instanceof ApiError) {
                toast({
                    title: 'Ошибка!',
                    description: `(${e.code}) Не удалось обновить статус подзадачи: ${e.message}`,
                })
            }
        }
    })
}

export const useDeleteTask = () => {
    const qc = useQueryClient();
    const {toast} = useToast();
    return useMutation({
        mutationFn: (data: {id: string}) =>
            TaskAPI.deleteTask(data.id),
        onSuccess: () => qc.invalidateQueries({queryKey: ["tasks"]}),
        onError: (e) => {
            if (e instanceof ApiError) {
                toast({
                    title: 'Ошибка!',
                    description: `(${e.code}) Не удалось удалить задачу: ${e.message}`,
                })
            }
        }
    })
}

interface CreateTaskDto {
    title: string;
    expireAt: string;
}

interface CreateSubtaskDto {
    parent: string;
    title: string;
}

interface ChangeSubtaskStatusDto {
    id: string;
    status: string;
}

interface UpdateTaskTitleDto {
    id: string;
    title: string;
}