import {Task, TaskAPI} from "@/api/tasks.ts";
import {useQuery} from "@tanstack/react-query";
type UseTasksResult = {
    tasks: Task[];
    totalPages: number;
    count: number;
    completed: number;
    isLoaded: boolean;
    error: Error | null;
}

export function useTasks(
    page: number = 0,
    size: number = 5,
    sortField: string = "createdAt",
    sortOrder: string = "desc",
    title: string = null,
    status: string = null
): UseTasksResult {
    const { data, isLoading, error } = useQuery({
        queryKey: ["tasks", page, size, sortField, sortOrder, title, status],
        queryFn: async () => {
            return TaskAPI.getTasks(page, size, sortField, sortOrder, title, status);
        },
        staleTime: 15000,
        refetchOnMount: false,
        placeholderData: (prev) => prev
    });

    const { data: countData } = useQuery({
        queryKey: ["task-count"],
        queryFn: async () => {
            return TaskAPI.getTasksCount();
        },
        staleTime: 15000,
        refetchOnMount: false,
        placeholderData: (prev) => prev
    })

    return {
        tasks: data?.content ?? [],
        totalPages: data?.page?.totalPages ?? 0,
        count: countData?.count ?? 0,
        completed: countData?.completed ?? 0,
        isLoaded: !isLoading,
        error: error as Error | null,
    }
}