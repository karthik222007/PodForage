import React, { useState } from "react";
import { 
  PlayCircle, PlusCircle, Sparkles, Server, HelpCircle, LogOut, 
  Search, Bell, Settings, ArrowUpRight, UploadCloud, ArrowRight,
  TrendingUp, Users, Mic, MoreVertical, MessageSquare, Flame, Laptop, Badge
} from "lucide-react";

interface ProjectItem {
  id: string;
  title: string;
  status: "Draft" | "Live" | "Ready";
  timeago: string;
  hosts: number;
  cover: string;
}

interface DashboardProps {
  username: string;
  onLogout: () => void;
  onNavigate: (view: string) => void;
  onSelectProject: (id: string) => void;
  projects: ProjectItem[];
}

export default function Dashboard({ username, onLogout, onNavigate, onSelectProject, projects }: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showAssistant, setShowAssistant] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: "1", title: "Synthesis Ready", msg: "Episode 12 voice rendering was completed successfully.", isRead: false },
    { id: "2", title: "Weekly Insights", msg: "Your podcast analytics show high retention in Segment 2.", isRead: true }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Filter projects by search
  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalCreditsUsed = 1240;
  const maxCredits = 5000;
  const creditPercent = (totalCreditsUsed / maxCredits) * 100;

  return (
    <div className="flex h-screen w-full bg-[#09090b] text-[#fafafa] font-sans overflow-hidden">
      
      {/* Side Navigation Rail */}
      <aside className="w-64 border-r border-zinc-800 bg-[#09090b]/90 flex flex-col justify-between hidden md:flex transition-all">
        <div className="flex flex-col flex-1">
          {/* Logo Brand Header */}
          <div className="p-6 flex items-center gap-3 border-b border-zinc-900">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center glow-indigo">
              <Mic className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-base tracking-tight">
              PodForge <span className="text-zinc-500">AI</span>
            </span>
          </div>

          {/* Quick Active Workspace Node Info */}
          <div className="p-4">
            <div className="flex items-center gap-3 p-3 bg-zinc-900/60 border border-zinc-800 rounded-xl">
              <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center">
                <Laptop className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-bold text-white truncate">Control Room</div>
                <div className="text-[10px] text-zinc-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block animate-pulse"></span>
                  AI Engine Active
                </div>
              </div>
            </div>
          </div>

          {/* Main Navigation Links */}
          <nav className="flex-grow px-4 py-2 space-y-1">
            <button 
              onClick={() => onNavigate("dashboard")}
              className="w-full flex items-center gap-3 px-3 py-2.5 bg-zinc-900 rounded-lg text-sm text-white font-semibold text-left transition-all cursor-pointer"
            >
              <Server className="w-4 h-4 text-indigo-400" />
              <span>Dashboard</span>
            </button>
            <button 
              onClick={() => onNavigate("studio")}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg text-sm font-medium text-left transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-zinc-500" />
              <span>Studio Wizard</span>
            </button>
            <button 
              onClick={() => onNavigate("script")}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg text-sm font-medium text-left transition-all cursor-pointer"
            >
              <Mic className="w-4 h-4 text-zinc-500" />
              <span>Voice Lab / Scripts</span>
            </button>
          </nav>
        </div>

        {/* Workspace Credits Meter & Upgrade Banner & Profile Actions */}
        <div className="p-4 space-y-4 border-t border-zinc-900">
          <div className="bg-zinc-950/80 border border-zinc-900 rounded-xl p-4">
            <div className="flex justify-between text-[10px] mb-2 text-zinc-500 uppercase font-bold tracking-wider">
              <span>Credits Consumed</span>
              <span>1,240 / 5,000</span>
            </div>
            <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${creditPercent}%` }}></div>
            </div>
          </div>

          <button 
            onClick={() => alert("Subscriptions are architectural placeholders - billing module to be completed in Stage 17.")}
            className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:opacity-90 rounded-lg text-xs font-bold tracking-wider uppercase transition-all shadow-md cursor-pointer"
          >
            Upgrade workspace Pro
          </button>

          <div className="flex flex-col gap-1 text-xs">
            <button className="flex items-center gap-2 text-zinc-500 hover:text-white py-1 transition-all text-left">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Support Helpdesk</span>
            </button>
            <button 
              onClick={onLogout}
              className="flex items-center gap-2 text-red-400 hover:text-red-300 py-1 transition-all text-left font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout calling</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* Dynamic Workspace Header */}
        <header className="h-16 border-b border-zinc-900 flex items-center justify-between px-6 md:px-8 bg-[#09090b]">
          <div className="flex items-center gap-2 text-xs md:text-sm text-zinc-500">
            <span>Control Room</span>
            <span>&rarr;</span>
            <span className="text-white font-medium">Overview</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Search Input */}
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#111114] border border-zinc-800 text-xs text-white rounded-full pl-9 pr-4 py-1.5 w-60 focus:outline-none focus:border-indigo-500 transition-all font-sans"
                placeholder="Search podcasts / drafts..."
              />
            </div>

            {/* Notifications Button */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 border border-zinc-800 bg-[#111114] hover:text-white rounded-lg transition-colors relative cursor-pointer"
              >
                <Bell className="w-4 h-4 text-zinc-400" />
                {notifications.some(n => !n.isRead) && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full animate-ping"></span>
                )}
              </button>

              {/* Toggle Popover Notifications */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 bg-[#111114] border border-zinc-800 rounded-xl shadow-2xl p-4 z-50 space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
                    <span className="text-xs font-bold text-white uppercase">System Logs</span>
                    <button 
                      onClick={() => setNotifications(prev => prev.map(n => ({...n, isRead: true})))}
                      className="text-[10px] text-indigo-400 hover:underline"
                    >
                      Clear alerts
                    </button>
                  </div>
                  <div className="space-y-2">
                    {notifications.map(n => (
                      <div key={n.id} className={`p-2 rounded ${n.isRead ? 'opacity-50' : 'bg-[#09090b]'}`}>
                        <div className="text-[11px] font-bold text-white flex items-center justify-between">
                          <span>{n.title}</span>
                          {!n.isRead && <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />}
                        </div>
                        <p className="text-[10px] text-zinc-400 mt-1 leading-snug">{n.msg}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Create CTA */}
            <button 
              onClick={() => onNavigate("studio")}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-xs text-white font-bold rounded-lg transition-all glow-indigo flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Forge Studio</span>
            </button>

            {/* Static User initials badge */}
            <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-bold flex items-center justify-center text-indigo-400">
              {username.substring(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Scrollable Content Container */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
          
          {/* Welcome Screen Banner */}
          <section className="relative overflow-hidden glass-card rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border-indigo-500/10 glow-indigo">
            <div className="relative z-10 space-y-3 max-w-xl">
              <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                Welcome back, <span className="text-indigo-400">{username || "Creator"}</span>.
              </h1>
              <p className="text-sm text-zinc-400 leading-relaxed">
                What story will you tell today? Your Gemini API and voice cloned synthesis endpoints are ready, primed for production-grade rendering.
              </p>
              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => onNavigate("studio")}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-xs font-bold rounded-lg flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Start New Production</span>
                </button>
                <button 
                  onClick={() => alert("Educational & Startup Pitch templates are fully mapped in the Studio Wizard view.")}
                  className="px-5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs hover:bg-zinc-850 transition-colors"
                >
                  Browse Templates
                </button>
              </div>
            </div>

            {/* Bouncing audio indicator illustration */}
            <div className="relative h-28 w-44 flex items-center justify-center gap-1.5">
              <div className="w-1.5 bg-indigo-500 rounded-full animate-bounce h-12"></div>
              <div className="w-1.5 bg-cyan-400 rounded-full animate-pulse h-20"></div>
              <div className="w-1.5 bg-indigo-400 rounded-full animate-bounce h-16"></div>
              <div className="w-1.5 bg-cyan-500 rounded-full animate-pulse h-24"></div>
              <div className="w-1.5 bg-indigo-500 rounded-full animate-bounce h-10"></div>
              <div className="w-1.5 bg-cyan-400 rounded-full animate-pulse h-16"></div>
              <div className="absolute -inset-4 bg-indigo-600/5 blur-2xl rounded-full" />
            </div>
          </section>

          {/* Quick Stats Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {/* Stat Item 1 */}
            <div className="bg-[#111114] border border-zinc-800 p-5 rounded-xl hover:border-indigo-500/20 transition-all flex flex-col justify-between h-36">
              <div className="flex justify-between items-start">
                <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Total Podcasts</p>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-bold">+12%</span>
              </div>
              <h3 className="text-3xl font-extrabold text-white">48</h3>
              <p className="text-[10px] text-zinc-500">Completed shows</p>
            </div>

            {/* Stat Item 2 */}
            <div className="bg-[#111114] border border-zinc-800 p-5 rounded-xl hover:border-indigo-500/20 transition-all flex flex-col justify-between h-36">
              <div className="flex justify-between items-start">
                <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Minutes Produced</p>
                <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded font-bold">+5.4k</span>
              </div>
              <h3 className="text-3xl font-extrabold text-white">124.8k</h3>
              <p className="text-[10px] text-zinc-500">Premium synthesis active</p>
            </div>

            {/* Stat Item 3 */}
            <div className="bg-[#111114] border border-zinc-800 p-5 rounded-xl hover:border-indigo-500/20 transition-all flex flex-col justify-between h-36">
              <div className="flex justify-between items-start">
                <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Follower Network</p>
                <span className="text-[10px] bg-indigo-500/15 text-indigo-400 px-1.5 py-0.5 rounded font-bold">New</span>
              </div>
              <h3 className="text-3xl font-extrabold text-white">8.2k</h3>
              <p className="text-[10px] text-zinc-500">Shared across Spotify/Apple</p>
            </div>

            {/* Stat Item 4 */}
            <div className="bg-[#111114] border border-zinc-800 p-5 rounded-xl hover:border-indigo-500/20 transition-all flex flex-col justify-between h-36">
              <div className="flex justify-between items-start">
                <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Remaining capacity</p>
                <span className="text-[10px] text-cyan-400 uppercase font-bold">Refill</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono text-zinc-400">
                  <span>Usage Meter</span>
                  <span>24.8%</span>
                </div>
                <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: "24.8%" }} />
                </div>
              </div>
            </div>
          </section>

          {/* Table Feed / Assistant Split area */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Recent Activity List Block */}
            <section className="lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-base font-bold text-white uppercase tracking-wider">Recent Workspace Activity</h2>
                <button className="text-xs text-indigo-400 hover:underline">View All</button>
              </div>

              <div className="bg-[#111114]/80 border border-zinc-800 rounded-xl overflow-hidden divide-y divide-zinc-900">
                {filteredProjects.map((p) => (
                  <div 
                    key={p.id} 
                    onClick={() => onSelectProject(p.id)}
                    className="p-4 hover:bg-zinc-900/60 transition-colors flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <img 
                        src={p.cover} 
                        alt="cover" 
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?q=80&w=100&auto=format&fit=crop";
                        }}
                        className="w-12 h-12 rounded-lg object-cover" 
                      />
                      <div>
                        <h4 className="text-sm font-semibold text-white hover:text-indigo-400 transition-colors">
                          {p.title}
                        </h4>
                        <p className="text-xs text-zinc-500 mt-0.5">{p.timeago} &bull; Hosted by AI {p.hosts} speakers</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        p.status === "Live" ? "bg-emerald-500/10 text-emerald-400" :
                        p.status === "Ready" ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30" :
                        "bg-zinc-800 text-zinc-400"
                      }`}>
                        {p.status}
                      </span>
                      <button className="p-1 hover:bg-zinc-850 rounded-md text-zinc-400 hover:text-white transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                {filteredProjects.length === 0 && (
                  <div className="p-10 text-center flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-indigo-500/10 flex items-center justify-center mb-2">
                      <Mic className="w-7 h-7 text-indigo-400" />
                    </div>
                    <p className="text-sm font-semibold text-white">
                      {searchQuery ? "No podcasts matched your search." : "No podcasts yet — start forging!"}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {searchQuery ? "Try a different search term." : "Head to Studio Wizard to create your first AI-powered podcast."}
                    </p>
                    {!searchQuery && (
                      <button
                        onClick={() => onNavigate("studio")}
                        className="mt-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-xs text-white font-bold rounded-lg flex items-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        Create First Podcast
                      </button>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Sidebar Assistant and Audio Upload module */}
            <section className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-white uppercase tracking-wider mb-4">Creator Insights</h2>
                <div className="bg-[#111114] border border-zinc-800 rounded-xl p-5 relative overflow-hidden group hover:border-indigo-500/20 transition-all">
                  <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-600/5 blur-3xl rounded-full" />
                  
                  <div className="space-y-3">
                    <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                      <Flame className="w-4 h-4" />
                    </div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wide">Optimize for Retention</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Your AI narration shows the highest engagement marks in the 3-5 minute range. We suggest inserting a supportive dynamic Jingle segment in between.
                    </p>
                    <button className="text-indigo-400 hover:text-indigo-300 text-xs font-bold flex items-center gap-1 pt-1 transition-colors">
                      <span>Apply template assist</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Import audio asset widget */}
              <div 
                onClick={() => alert("Audio Uploader is ready. You can browse and select custom templates during Phase 11 & Phase 15.")}
                className="bg-[#09090b] border-2 border-dashed border-zinc-800 hover:border-indigo-500/40 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-zinc-900/10 transition-colors"
              >
                <UploadCloud className="w-8 h-8 text-indigo-400 mb-2 animate-bounce" />
                <p className="text-xs font-bold text-white tracking-wide">Import Audio Asset</p>
                <p className="text-[10px] text-zinc-500 mt-1">MP3, WAV, or metadata CSV up to 150MB</p>
              </div>
            </section>

          </div>
        </div>
      </main>

      {/* Holographic Assistant Floating Orb (Stitch Replica) */}
      <div className="fixed bottom-6 right-6 z-50 group">
        <div className="relative">
          {/* Animated Background Pulse Rings */}
          <div className="absolute inset-x-0 inset-y-0 bg-indigo-500/20 rounded-full blur-xl scale-125 animate-pulse" />
          
          <button 
            onClick={() => setShowAssistant(!showAssistant)}
            className="relative w-14 h-14 bg-gradient-to-tr from-indigo-600 to-indigo-500 hover:text-white rounded-full flex items-center justify-center shadow-lg cursor-pointer transform hover:scale-105 active:scale-95 transition-all outline-none border border-indigo-400/40"
          >
            <Sparkles className="w-6 h-6 text-white animate-spin-slow" />
          </button>

          {/* Floating Bubble Popover Dialog */}
          {showAssistant && (
            <div className="absolute bottom-16 right-0 w-80 bg-[#111114] border border-zinc-800 rounded-xl p-4 shadow-2xl space-y-3 z-55 glow-indigo">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-900">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 animate-pulse" />
                  Forge Assistant
                </span>
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
              </div>

              <p className="text-xs text-zinc-300 leading-relaxed">
                "Hey {username || "Creator"}! I've scanned the analytics outline. We noticed the transition at 02:14 could use a smoother voice blending. Want me to simulate a script rewrite?"
              </p>

              <div className="flex flex-col gap-1.5">
                <button 
                  onClick={() => {
                    alert("Transition optimizer requested. Setting custom script markers...");
                    setShowAssistant(false);
                  }}
                  className="w-full text-left bg-zinc-900 hover:bg-zinc-850 p-2 text-[10px] rounded text-indigo-400 font-bold transition-all"
                >
                  Yes, optimize script segments
                </button>
                <button 
                  onClick={() => {
                    onNavigate("studio");
                    setShowAssistant(false);
                  }}
                  className="w-full text-left bg-zinc-900 hover:bg-zinc-850 p-2 text-[10px] rounded text-zinc-400 transition-all font-medium"
                >
                  Launch Forge Studio Wizard &rarr;
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
