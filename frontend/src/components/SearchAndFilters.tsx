import {Search, Filter, ArrowUpDown} from "lucide-react";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {cn} from "@/lib/utils";
import { memo } from "react";

interface SearchAndFiltersProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    activeFilter: "all" | "completed" | "in_progress" | "overdue";
    onFilterChange: (filter: "all" | "completed" | "in_progress" | "overdue") => void;
    sortBy: "createdAt" | "expireAt" | "title";
    onSortChange: (sort: "createdAt" | "expireAt" | "title") => void;
    sortOrder: "asc" | "desc";
    onSortOrderToggle: () => void;
}

export const SearchAndFilters = memo(function SearchAndFilters({
                                     searchQuery,
                                     onSearchChange,
                                     activeFilter,
                                     onFilterChange,
                                     sortBy,
                                     onSortChange,
                                     sortOrder,
                                     onSortOrderToggle,
                                 }: SearchAndFiltersProps) {
    return (
        <div className="space-y-4">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"/>
                <Input
                    placeholder="Поиск задач и подзадач..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="pl-10 bg-card border-border/50"
                />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Filter className="w-4 h-4"/>
                    <span>Фильтры:</span>
                </div>
                <Button
                    variant={activeFilter === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => onFilterChange("all")}
                    className={cn(
                        "rounded-full",
                        activeFilter === "all" && "shadow-sm shadow-primary/20"
                    )}
                >
                    Все задачи
                </Button>
                <Button
                    variant={activeFilter === "completed" ? "default" : "outline"}
                    size="sm"
                    onClick={() => onFilterChange("completed")}
                    className={cn(
                        "rounded-full",
                        activeFilter === "completed" && "shadow-sm shadow-primary/20"
                    )}
                >
                    Выполненные
                </Button>
                <Button
                    variant={activeFilter === "in_progress" ? "default" : "outline"}
                    size="sm"
                    onClick={() => onFilterChange("in_progress")}
                    className={cn(
                        "rounded-full",
                        activeFilter === "in_progress" && "shadow-sm shadow-primary/20"
                    )}
                >
                    В процессе
                </Button>
                <Button
                    variant={activeFilter === "overdue" ? "default" : "outline"}
                    size="sm"
                    onClick={() => onFilterChange("overdue")}
                    className={cn(
                        "rounded-full",
                        activeFilter === "overdue" && "shadow-sm shadow-primary/20"
                    )}
                >
                    Просроченные
                </Button>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ArrowUpDown className="w-4 h-4"/>
                    <span>Сортировка:</span>
                </div>
                <Button
                    variant={sortBy === "createdAt" ? "default" : "outline"}
                    size="sm"
                    onClick={() => onSortChange("createdAt")}
                    className="rounded-full"
                >
                    По дате создания
                </Button>
                <Button
                    variant={sortBy === "expireAt" ? "default" : "outline"}
                    size="sm"
                    onClick={() => onSortChange("expireAt")}
                    className="rounded-full"
                >
                    По дедлайну
                </Button>
                <Button
                    variant={sortBy === "title" ? "default" : "outline"}
                    size="sm"
                    onClick={() => onSortChange("title")}
                    className="rounded-full"
                >
                    По названию
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={onSortOrderToggle}
                    className="rounded-full"
                >
                    {sortOrder === "asc" ? "↑" : "↓"}
                </Button>
            </div>
        </div>
    );
});
