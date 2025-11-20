import { Github, Sparkles, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {useAuth} from "@/lib/auth.tsx";

export function Header() {
  const {loginWithGitHub, logout, state} = useAuth();

  const handleAuth = () => {
    loginWithGitHub();
  };

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-lg sticky top-0 z-10 shadow-sm">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              TaskFlow
            </h1>
            <p className="text-xs text-muted-foreground">Управление задачами</p>
          </div>
        </div>
        
        {state.isAuthenticated ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground hidden sm:block">
              {state.user?.username}
            </span>
            <Avatar className="w-10 h-10 border-2 border-primary/30 ring-2 ring-primary/10">
              <AvatarImage src={state.user?.avatar} alt={state.user?.username} />
              <AvatarFallback className="bg-primary/10 text-primary">{state.user?.username[0]}</AvatarFallback>
            </Avatar>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <Button onClick={handleAuth} className="gap-2 rounded-xl shadow-sm shadow-primary/20">
            <Github className="w-4 h-4" />
            <span className="hidden sm:inline">Войти через GitHub</span>
          </Button>
        )}
      </div>
    </header>
  );
}
