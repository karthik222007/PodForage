import React, { useState, useEffect } from "react";
import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import Dashboard from "./components/Dashboard";
import ForgeStudio from "./components/ForgeStudio";
import ScriptEditor from "./components/ScriptEditor";

interface ProjectItem {
  id: string;
  title: string;
  status: "Draft" | "Live" | "Ready";
  timeago: string;
  hosts: number;
  cover: string;
}

export default function App() {
  const [username, setUsername] = useState<string>("");
  const [view, setView] = useState<string>("landing");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Projects list — starts empty for new users
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  // Active generated script — null until a script is generated
  const [activeScript, setActiveScript] = useState<{
    title: string;
    intro: string;
    segments: { speaker: "Seraphina" | "Elias-9"; dialogue: string }[];
    conclusion: string;
  } | null>(null);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch("/api/auth/me");
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.user) {
            setUsername(data.user.username);
            setView((currentView) => 
              currentView === "landing" || currentView === "auth" 
                ? "dashboard" 
                : currentView
            );
          }
        }
      } catch (err) {
        console.error("Session check failed:", err);
      }
    };
    checkSession();
  }, []);

  const handleLogin = (user: string) => {
    setUsername(user);
    setView("dashboard");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout request failed:", err);
    }
    setUsername("");
    setView("landing");
  };


  const handleScriptGenerated = (script: any) => {
    setActiveScript(script);
    
    // Auto insert into projects list
    const newProject: ProjectItem = {
      id: Math.random().toString(),
      title: script.title || "Synthetic Brief",
      status: "Draft",
      timeago: "Just now",
      hosts: 2,
      cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=150&auto=format&fit=crop"
    };

    setProjects([newProject, ...projects]);
  };

  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    setView("script");
  };

  // Simple View Router
  switch (view) {
    case "landing":
      return (
        <LandingPage 
          onStart={() => setView(username ? "dashboard" : "auth")} 
          onNavigate={(v) => setView(v)} 
        />
      );

    case "auth":
      return (
        <AuthPage 
          onLogin={handleLogin} 
          onNavigate={(v) => setView(v)} 
        />
      );

    case "dashboard":
      return (
        <Dashboard 
          username={username} 
          onLogout={handleLogout} 
          onNavigate={(v) => setView(v)}
          onSelectProject={handleSelectProject}
          projects={projects}
        />
      );

    case "studio":
      return (
        <ForgeStudio 
          username={username}
          onNavigate={(v) => setView(v)}
          onScriptGenerated={handleScriptGenerated}
        />
      );

    case "script":
      // If no script has been generated yet, redirect to the studio
      if (!activeScript) {
        return (
          <ForgeStudio 
            username={username}
            onNavigate={(v) => setView(v)}
            onScriptGenerated={handleScriptGenerated}
          />
        );
      }
      return (
        <ScriptEditor 
          script={activeScript} 
          onNavigate={(v) => setView(v)} 
        />
      );

    default:
      return (
        <LandingPage 
          onStart={() => setView("auth")} 
          onNavigate={(v) => setView(v)} 
        />
      );
  }
}
