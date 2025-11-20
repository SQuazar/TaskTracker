import {useEffect} from "react";
import {useAuth} from "@/lib/auth.tsx";
import {Github, LoaderCircle, LogIn} from "lucide-react";
import {Button} from "@/components/ui/button.tsx";

export const Login = () => {
    const {loginWithGitHub, logout, state} = useAuth();

    return (
        <div
            className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
            <div
                className="max-w-md w-full bg-card rounded-3xl shadow-2xl border border-border/50 p-8 text-center space-y-6">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                    <LogIn className="w-10 h-10 text-primary"/>
                </div>
                <div className="space-y-2">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                        Добро пожаловать в TaskFlow!
                    </h2>
                    <p className="text-muted-foreground text-lg">
                        Войдите, чтобы начать управлять своими задачами
                    </p>
                </div>
                <Button
                    size="lg"
                    className="w-full"
                    onClick={() => loginWithGitHub()}
                >
                    <Github className="w-5 h-5"/>
                    Войти через GitHub
                </Button>
            </div>
        </div>
    )
}