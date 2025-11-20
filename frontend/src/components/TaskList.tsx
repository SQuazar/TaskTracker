import {SearchAndFilters} from "@/components/SearchAndFilters.tsx";
import CreateGroupModal from "@/components/CreateGroupModal.tsx";
import {Button} from "@/components/ui/button.tsx";
import {useTasks} from "@/hooks/use-tasks.tsx";
import {TaskGroup} from "@/components/TaskGroup.tsx";
import {useCallback, useState} from "react";
import {useDebounce} from "@/hooks/use-debounce.ts";

const TaskList = () => {
    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 500);

    const [filter, setFilter] = useState<"all" | "completed" | "in_progress" | "overdue">("all");
    const [sort, setSort] = useState<"createdAt" | "expireAt" | "title">("createdAt");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    const [page, setPage] = useState(0);

    const filterStatus = () => {
        if (filter === "all") return null;
        if (filter === "completed") return "DONE";
        if (filter == "in_progress") return "IN_PROGRESS";
        if (filter == "overdue") return "EXPIRED";
        return null;
    }

    const {tasks, count, completed, totalPages} =
        useTasks(page, 5, sort, sortOrder, debouncedSearch, filterStatus());

    const handleSortOrderToggle = useCallback(() => {
        setSortOrder(prev => prev === "asc" ? "desc" : "asc");
    }, []);

    return (
        <main className="container mx-auto px-4 py-8 max-w-5xl">
            <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-4xl font-bold mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                            Мои задачи
                        </h2>
                        <p className="text-muted-foreground">
                            {completed} из {count} подзадач выполнено
                        </p>
                    </div>

                    <CreateGroupModal/>
                </div>

                <SearchAndFilters
                    key="filters"
                    searchQuery={search}
                    onSearchChange={(query) => setSearch(query)}
                    activeFilter={filter}
                    onFilterChange={setFilter}
                    sortBy={sort}
                    onSortChange={setSort}
                    sortOrder={sortOrder}
                    onSortOrderToggle={handleSortOrderToggle}
                />
            </div>
            <div className="space-y-4">
                {tasks?.map((group) => (
                    <TaskGroup
                        key={group.id}
                        group={group}
                    />
                ))}
            </div>

            {tasks?.length === 0 && (
                <div className="text-center py-16 bg-card/50 rounded-2xl border border-border/50">
                    <p className="text-muted-foreground text-lg">
                        {search || filter !== "all"
                            ? "Ничего не найдено"
                            : "Нет задач. Создайте первую задачу!"}
                    </p>
                </div>
            )}

            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(p => Math.max(0, p - 1))}
                        disabled={page === 0}
                    >
                        Назад
                    </Button>
                    <span className="text-sm text-muted-foreground">
                            Страница {page + 1} из {totalPages}
                        </span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                        disabled={page === totalPages - 1}
                    >
                        Вперед
                    </Button>
                </div>
            )}
        </main>
    )
}

export default TaskList;