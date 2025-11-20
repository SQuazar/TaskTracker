import {Header} from "@/components/Header";
import TaskList from "@/components/TaskList.tsx";

const Index = () => {

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
            <Header/>
            <TaskList/>
        </div>
    );
};

export default Index;
