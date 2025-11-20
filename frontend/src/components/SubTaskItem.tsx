import {Check, Trash2, Clock, Edit2, X} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {cn} from "@/lib/utils";
import {Subtask} from "@/api/tasks.ts";
import {useState} from "react";
import {useChangeTaskStatus, useDeleteTask, useUpdateTask} from "@/hooks/useTasksAction.ts";

interface SubTaskItemProps {
    subtask: Subtask;
}

export function SubTaskItem({subtask}: SubTaskItemProps) {
    const changeStatus = useChangeTaskStatus();
    const deleteTask = useDeleteTask();
    const updateTitle = useUpdateTask();

    const [isEditing, setIsEditing] = useState(false);
    const [editedTitle, setEditedTitle] = useState(subtask.title);

    const getNextStatus = () => {
        if (subtask.status === 'TODO') return 'IN_PROGRESS';
        if (subtask.status === 'IN_PROGRESS') return 'DONE';
        return 'TODO';
    };

    const updateStatus = async () => {
        const next = getNextStatus();
        changeStatus.mutate({id: subtask.id, status: next})
    }

    const handleDelete = async () => {
        deleteTask.mutate({id: subtask.id})
    }

    const handleUpdateTitle = async () => {
        if (editedTitle.trim() && editedTitle !== subtask.title) {
            updateTitle.mutate({id: subtask.id, title: editedTitle.trim()})
            setIsEditing(false);
        } else {
            setIsEditing(false);
            setEditedTitle(subtask.title);
        }
    };

    return (
        <div
            onClick={() => !isEditing && updateStatus()}
            className="cursor-pointer flex items-center gap-3 p-3 bg-background/50 rounded-xl border border-border/50 hover:border-primary/30 transition-all group select-none hover:select-text">
            <div
                className={cn(
                    "flex items-center justify-center w-5 h-5 rounded-md border-2 transition-all shrink-0",
                    subtask.status === 'DONE' && "bg-success border-success shadow-sm shadow-success/20",
                    subtask.status === 'IN_PROGRESS' && "bg-warning border-warning shadow-sm shadow-warning/20",
                    subtask.status === 'TODO' && "border-muted-foreground/30 hover:border-primary"
                )}
            >
                {subtask.status === 'DONE' && <Check className="w-3 h-3 text-white"/>}
                {subtask.status === 'IN_PROGRESS' && <Clock className="w-3 h-3 text-white"/>}
            </div>
            {isEditing ? (
                <div className="flex items-center gap-2 flex-1">
                    <Input
                        value={editedTitle}
                        onChange={(e) => setEditedTitle(e.target.value)}
                        onKeyDown={async (e) => {
                            if (e.key === "Enter") await handleUpdateTitle();
                            if (e.key === "Escape") {
                                setIsEditing(false);
                                setEditedTitle(subtask.title);
                            }
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="h-8 text-sm"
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
                        <Check className="w-3.5 h-3.5 text-success"/>
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsEditing(false);
                            setEditedTitle(subtask.title);
                        }}
                        className="h-8 w-8 p-0"
                    >
                        <X className="w-3.5 h-3.5 text-destructive"/>
                    </Button>
                </div>
            ) : (
                <>
                    <span
                        className={cn(
                            "flex-1 transition-all text-sm",
                            subtask.status === 'DONE' && "line-through text-muted-foreground"
                        )}
                    >
                        {subtask.title}
                    </span>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsEditing(true);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0"
                    >
                        <Edit2 className="w-3.5 h-3.5"/>
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={async (e) => {
                            e.stopPropagation();
                            await handleDelete();
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0"
                    >
                        <Trash2 className="w-3.5 h-3.5 text-destructive"/>
                    </Button>
                </>
            )}
        </div>
    );
}
