import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger} from "@/components/ui/dialog.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Plus} from "lucide-react";
import {Label} from "@/components/ui/label.tsx";
import {Input} from "@/components/ui/input.tsx";
import {useState} from "react";
import {useCreateTask} from "@/hooks/useTasksAction.ts";

const CreateGroupModal = () => {
    const createTask  = useCreateTask();

    const [isOpen, setIsOpen] = useState(false);

    const [title, setTitle] = useState("");
    const [date, setDate] = useState("");

    const createGroup = async () => {
        if (title.trim() && date.trim()) {
            createTask.mutate({title, expireAt: date})
            setIsOpen(false);
            setTitle("")
            setDate("")
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button size="lg" className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                    <Plus className="w-5 h-5"/>
                    Новая задача
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Создать новую задачу</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Название задачи</Label>
                        <Input
                            id="title"
                            placeholder="Название..."
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && createGroup()}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="date">Срок выполнения (опционально)</Label>
                        <Input
                            id="date"
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </div>
                    <Button onClick={createGroup} className="w-full">
                        Создать
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default CreateGroupModal;