import {ChevronDown, Plus, Trash2, Calendar, Edit2, Check, X, Pin} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Badge} from "@/components/ui/badge";
import {SubTaskItem} from "./SubTaskItem";
import {cn} from "@/lib/utils";
import {useState} from "react";
import {Task} from "@/api/tasks.ts";
import {isBefore, startOfDay} from "date-fns";
import {useCreateSubtask, useDeleteTask, useTogglePinTask, useUpdateTask} from "@/hooks/useTasksAction.ts";
import * as React from "react";

interface TaskGroupProps {
    group: Task;
}

export function TaskGroup({group}: TaskGroupProps) {
    const createSubtask = useCreateSubtask();
    const deleteTask = useDeleteTask();
    const updateTitle = useUpdateTask();
    const togglePinTask = useTogglePinTask();

    const [isOpen, setIsOpen] = useState(false);
    const [newSubtaskText, setNewSubtaskText] = useState("");
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [editedTitle, setEditedTitle] = useState(group.title);

    const completedCount = group.subtasks.filter((st) => st.status === 'DONE').length;
    const inProgressCount = group.subtasks.filter((st) => st.status === 'IN_PROGRESS').length;
    const totalCount = group.subtasks.length;
    const isOverdue = group.expireAt && isBefore(startOfDay(new Date(group.expireAt)), startOfDay(new Date()));

    const handleAddSubtask = async () => {
        if (newSubtaskText.trim()) {
            createSubtask.mutate({parent: group.id, title: newSubtaskText});
            setNewSubtaskText("");
        }
    };

    const handleUpdateTitle = async () => {
        if (editedTitle.trim() && editedTitle !== group.title) {
            updateTitle.mutate({id: group.id, title: editedTitle});
            setIsEditingTitle(false);
        } else {
            setIsEditingTitle(false);
            setEditedTitle(group.title);
        }
    };

    const handleTogglePin = (e: React.MouseEvent) => {
        e.stopPropagation();
        togglePinTask.mutate({id: group.id})
    };

    return (
        <div className={cn(
            "bg-card rounded-2xl border overflow-hidden shadow-sm hover:shadow-md transition-all group",
            group.status === 'DONE' && "border-success/50 shadow-success/10",
            group.status === 'IN_PROGRESS' && "border-warning/50 shadow-warning/10",
            group.status === 'EXPIRED' && "border-destructive/50 shadow-destructive/10",
        )}>
            <div
                className={cn(
                    "flex items-center justify-between p-5 cursor-pointer bg-gradient-to-r transition-all select-none touch-manipulation",
                    group.status === 'DONE' && "from-success/10 to-transparent",
                    group.status === 'IN_PROGRESS' && "from-warning/10 to-transparent",
                    group.status === 'EXPIRED' && "from-destructive/10 to-transparent",
                    group.status === 'TODO' && "from-primary/5 to-transparent"
                )}
                onClick={() => !isEditingTitle && setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-3 flex-1">
                    <ChevronDown
                        className={cn(
                            "w-5 h-5 text-muted-foreground transition-transform",
                            !isOpen && "-rotate-90"
                        )}
                    />
                    <div className="flex-1">
                        {isEditingTitle ? (
                            <div className="flex items-center gap-2">
                                <Input
                                    value={editedTitle}
                                    onChange={(e) => setEditedTitle(e.target.value)}
                                    onKeyDown={async (e) => {
                                        if (e.key === "Enter") await handleUpdateTitle();
                                        if (e.key === "Escape") {
                                            setIsEditingTitle(false);
                                            setEditedTitle(group.title);
                                        }
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    className="h-8 text-lg font-semibold"
                                    autoFocus
                                />
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={async (e) => {
                                        e.stopPropagation();
                                        await handleUpdateTitle();
                                    }}
                                    className="h-8 w-8 p-0"
                                >
                                    <Check className="w-4 h-4 text-success"/>
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setIsEditingTitle(false);
                                        setEditedTitle(group.title);
                                    }}
                                    className="h-8 w-8 p-0"
                                >
                                    <X className="w-4 h-4 text-destructive"/>
                                </Button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-lg cursor-text select-none hover:select-text">{group.title}</h3>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setIsEditingTitle(true);
                                    }}
                                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <Edit2 className="w-3 h-3"/>
                                </Button>
                            </div>
                        )}
                        <div
                            className="flex items-center gap-2 mt-1 flex-wrap cursor-text select-none hover:select-text">
              <span className="text-sm text-muted-foreground">
                {completedCount}/{totalCount} выполнено
                  {inProgressCount > 0 && ` • ${inProgressCount} в процессе`}
              </span>
                            <Badge variant="outline" className="text-xs">
                                Создано: {new Date(group.createdAt).toLocaleDateString("ru-RU")}
                            </Badge>
                            {group.expireAt && (
                                <Badge variant={isOverdue ? "destructive" : "secondary"} className="text-xs">
                                    <Calendar className="w-3 h-3 mr-1"/>
                                    {new Date(group.expireAt).toLocaleDateString("ru-RU")}
                                </Badge>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleTogglePin}
                        className="h-8 w-8 p-0"
                    >
                        <Pin className={cn("w-4 h-4 transition-all", group.pinned && "fill-primary text-primary")}/>
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={async (e) => {
                            e.stopPropagation();
                            deleteTask.mutate({id: group.id})
                        }}
                        className="h-8 w-8 p-0"
                    >
                        <Trash2 className="w-4 h-4 text-destructive"/>
                    </Button>
                </div>
            </div>

            {isOpen && (
                <div className="p-5 pt-0 space-y-3 mt-2">
                    {group.subtasks.map((subtask) => (
                        <SubTaskItem
                            key={subtask.id}
                            subtask={subtask}
                        />
                    ))}

                    <div className="flex gap-2 mt-4">
                        <Input
                            placeholder="Добавить подзадачу..."
                            value={newSubtaskText}
                            onChange={(e) => setNewSubtaskText(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleAddSubtask()}
                            className="flex-1 bg-background/50"
                        />
                        <Button onClick={handleAddSubtask} size="sm" variant="secondary">
                            <Plus className="w-4 h-4"/>
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
