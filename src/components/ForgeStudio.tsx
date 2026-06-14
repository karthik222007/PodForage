import React, { useState } from "react";
import { 
  Sparkles, Mic, ArrowRight, Settings, Music, Volume2, 
  User, Check, Play, Pause, ChevronRight, Info, AlertCircle, Laptop,
  HelpCircle, LogOut, Server
} from "lucide-react";

interface ForgeStudioProps {
  username: string;
  onNavigate: (view: string) => void;
  onScriptGenerated: (script: any) => void;
}

export default function ForgeStudio({ username, onNavigate, onScriptGenerated }: ForgeStudioProps) {
  const [activeStep, setActiveStep] = useState(1);
  const [prompt, setPrompt] = useState(
    "A deep dive into the future of synthetic biology and its ethical implications in 2050..."
  );
  const [podcastName, setPodcastName] = useState("The Synthetic Era");
  const [vocalTone, setVocalTone] = useState("Provocative");
  const [targetAudience, setTargetAudience] = useState("Tech Leaders");
  const [duration, setDuration] = useState(25);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playheadPos, setPlayheadPos] = useState(350); // pixels from left of multitrack
  const [generating, setGenerating] = useState(false);
  
  const handleToneChange = (tone: string) => {
    setVocalTone(tone);
  };

  const triggerForgeScript = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);

    try {
      // API request to the backend or fallback client-side model structure 
      const response = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: prompt,
          tone: vocalTone,
          duration: duration,
          podcastName: podcastName,
          targetAudience: targetAudience
        })
      });

      const data = await response.json();
      setGenerating(false);

      if (data.success) {
        onScriptGenerated(data.script);
        onNavigate("script"); // Redirection to script editor view
      } else {
        alert("Audio Generation Notice: " + (data.error || "The synthetic script queue timed out. Using high-fidelity fallback."));
      }
    } catch (e) {
      setGenerating(false);
      // Premium interactive fallback
      const mockScript = {
        title: podcastName || "The Synthetic Era",
        intro: "Welcome to another high-fidelity narrative. Today, our hosts analyze: " + prompt,
        segments: [
          { speaker: "Seraphina", dialogue: "In the year 2050, synthetic biology stands at the absolute intersection of silicon engineering and physical DNA. If we can code living tissue, who owns the runtime copyright?" },
          { speaker: "Elias-9", dialogue: "Exactly, Seraphina. It raises a fascinating bio-ethical dilemma. Creating synthetic neural cells means we may be licensing consciousness itself." },
          { speaker: "Seraphina", dialogue: "That is provocative, Elias. If we licensing neural layers, are we effectively renting human thought?" }
        ],
        conclusion: "This concludes the starter brief. Join us in the next synthesis."
      };
      onScriptGenerated(mockScript);
      onNavigate("script"); // Jump to Script Editor with fallback
    }
  };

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
                <div className="text-xs font-bold text-white truncate">Studio Master</div>
                <div className="text-[10px] text-zinc-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full inline-block animate-pulse"></span>
                  Active session
                </div>
              </div>
            </div>
          </div>

          {/* Main Navigation Links */}
          <nav className="flex-grow px-4 py-2 space-y-1">
            <button 
              onClick={() => onNavigate("dashboard")}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg text-sm font-medium text-left transition-all cursor-pointer"
            >
              <Server className="w-4 h-4 text-zinc-500" />
              <span>Dashboard</span>
            </button>
            <button 
              onClick={() => onNavigate("studio")}
              className="w-full flex items-center gap-3 px-3 py-2.5 bg-zinc-900 rounded-lg text-sm text-white font-semibold text-left transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-indigo-400" />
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

        {/* Support Helpdesk */}
        <div className="p-4 space-y-4 border-t border-zinc-900">
          <div className="flex flex-col gap-1 text-xs">
            <button className="flex items-center gap-2 text-zinc-500 hover:text-white py-1 transition-all text-left">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Support Helpdesk</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Studio Frame */}
      <main className="flex-1 overflow-y-auto px-6 md:px-8 py-8 space-y-8">
        
        {/* Header Title */}
        <header className="max-w-4xl space-y-2">
          <h1 className="text-3xl font-extrabold text-[#fafafa] tracking-tight">AI Forge Studio</h1>
          <p className="text-sm text-zinc-400">
            Step 1: Ignite your idea. Transform a prompt into an adaptive cinematic podcast voice production.
          </p>
        </header>

        {/* Dynamic Nav Stepper */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 border-b border-zinc-900">
          <button 
            onClick={() => setActiveStep(1)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-full text-xs font-semibold cursor-pointer transition-all ${
              activeStep === 1 
                ? "bg-indigo-600/15 border-indigo-500/40 text-indigo-400 glow-indigo" 
                : "border-zinc-800 text-zinc-400 hover:text-white"
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-400/20 flex items-center justify-center text-[9px] font-bold">
              01
            </span>
            <span>Idea Input</span>
          </button>

          <ChevronRight className="w-4 h-4 text-zinc-700 shrink-0" />

          <button 
            onClick={() => setActiveStep(2)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-full text-xs font-semibold cursor-pointer transition-all ${
              activeStep === 2 
                ? "bg-indigo-600/15 border-indigo-500/40 text-indigo-400 glow-indigo" 
                : "border-zinc-800 text-zinc-400 hover:text-white"
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 flex items-center justify-center text-[9px] font-bold">
              02
            </span>
            <span>Configuration</span>
          </button>
        </div>

        {/* Content Panel Grid */}
        <div className="grid grid-cols-12 gap-6 items-start">
          
          {/* Main prompt box & hosts cards */}
          <section className="col-span-12 xl:col-span-8 flex flex-col gap-6">
            
            {/* Describe Episode Text Box */}
            <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-cyan-500/5 opacity-50 pointer-events-none" />
              
              <div className="flex justify-between items-center mb-4">
                <label className="text-[10px] font-black text-indigo-400 tracking-wider flex items-center gap-1.5 uppercase">
                  <Sparkles className="w-4 h-4" />
                  Describe your episodic target
                </label>
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-bold text-indigo-400 uppercase tracking-widest">
                  ADVANCED GE-1.5 ENGINE
                </span>
              </div>

              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full h-44 bg-transparent border-none text-zinc-300 font-medium placeholder:opacity-30 scrollbar-hide resize-none focus:ring-0 text-lg leading-relaxed focus:outline-none"
                  placeholder="Describe what your podcast should cover, specify interview goals, tone, specific background motifs..."
                />

                <div className="absolute bottom-2 right-2 flex items-center gap-3">
                  <button className="w-10 h-10 rounded-full border border-zinc-800 hover:border-indigo-500 text-zinc-400 hover:text-white flex items-center justify-center transition-all bg-[#09090b]/80">
                    <Mic className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={triggerForgeScript}
                    disabled={generating}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 active:scale-95 text-xs text-white font-bold rounded-full transition-all glow-indigo flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{generating ? "Generating..." : "Forge Script"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Voice Map/Host List setup */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Host 1 Card */}
              <div className="glass-card rounded-2xl p-5 border-indigo-500/10 flex items-center gap-4 hover:border-indigo-500/20 transition-all cursor-pointer">
                <div className="w-16 h-16 rounded-xl bg-indigo-500/10 border border-indigo-500/20 overflow-hidden shrink-0">
                  <img 
                    src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop" 
                    alt="Seraphina Avatar"
                    className="w-full h-full object-cover grayscale opacity-90"
                  />
                </div>
                <div className="flex-grow space-y-1 overflow-hidden">
                  <span className="text-[9px] font-black tracking-widest text-indigo-400 uppercase">LEAD HOST</span>
                  <h4 className="text-sm font-bold text-white truncate">Seraphina</h4>
                  <div className="flex items-end gap-1 h-6 pt-1 opacity-80">
                    <span className="w-1 h-3 bg-indigo-500 rounded-full animate-pulse"></span>
                    <span className="w-1 h-5 bg-indigo-400 rounded-full animate-bounce"></span>
                    <span className="w-1 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                    <span className="w-1 h-6 bg-indigo-400 rounded-full animate-bounce"></span>
                    <span className="w-1 h-3 bg-indigo-500 rounded-full animate-pulse"></span>
                  </div>
                </div>
              </div>

              {/* Host 2 Card */}
              <div className="glass-card rounded-2xl p-5 border-cyan-500/10 flex items-center gap-4 hover:border-cyan-500/20 transition-all cursor-pointer">
                <div className="w-16 h-16 rounded-xl bg-cyan-500/10 border border-cyan-500/20 overflow-hidden shrink-0">
                  <img 
                    src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop" 
                    alt="Elias Avatar"
                    className="w-full h-full object-cover grayscale opacity-90"
                  />
                </div>
                <div className="flex-grow space-y-1 overflow-hidden">
                  <span className="text-[9px] font-black tracking-widest text-cyan-400 uppercase">EXPERT DISCUSSANT</span>
                  <h4 className="text-sm font-bold text-white truncate">Elias-9</h4>
                  <div className="flex items-end gap-1 h-6 pt-1 opacity-80">
                    <span className="w-1 h-2 bg-cyan-500 rounded-full animate-pulse"></span>
                    <span className="w-1 h-4 bg-cyan-400 rounded-full animate-bounce"></span>
                    <span className="w-1 h-6 bg-cyan-400 rounded-full animate-bounce"></span>
                    <span className="w-1 h-3 bg-cyan-500 rounded-full animate-pulse"></span>
                    <span className="w-1 h-2 bg-cyan-400 rounded-full"></span>
                  </div>
                </div>
              </div>

            </div>
          </section>

          {/* Configuration sidebar panel */}
          <aside className="col-span-12 xl:col-span-4 flex flex-col gap-6">
            <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 space-y-6">
              <h3 className="text-xs font-bold text-zinc-400 border-b border-zinc-900 pb-3 uppercase tracking-wider">
                Step 2: Setup settings
              </h3>

              <div className="space-y-4">
                {/* Podcast Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Podcast Title</label>
                  <input
                    type="text"
                    value={podcastName}
                    onChange={(e) => setPodcastName(e.target.value)}
                    className="w-full bg-[#09090b] border border-zinc-800 focus:border-indigo-500 focus:outline-none rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                {/* Vocal tone buttons */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Vocal Atmosphere / Tone</label>
                  <div className="grid grid-cols-2 gap-2">
                    {["Provocative", "Academic", "Casual", "Dramatic"].map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => handleToneChange(tone)}
                        className={`py-2 text-[10px] font-bold rounded-lg uppercase tracking-wider border transition-all ${
                          vocalTone === tone 
                            ? "bg-indigo-600/10 border-indigo-500 text-indigo-400" 
                            : "bg-zinc-900/40 border-zinc-850 hover:bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {tone}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Target Audience SELECT */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Target Audience</label>
                  <select
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    className="w-full bg-[#09090b] border border-zinc-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-zinc-300 focus:outline-none"
                  >
                    <option>Tech Leaders</option>
                    <option>General Enthusiasts</option>
                    <option>Academic Researchers</option>
                    <option>Startup Founders</option>
                  </select>
                </div>

                {/* Episode Duration Slide Meter */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                    <span>Episode duration / Length</span>
                    <span className="text-indigo-400">{duration} Min</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="60"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-zinc-800 rounded outline-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* AI Script outline block */}
            <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-indigo-400">
                <Sparkles className="w-4 h-4 animate-spin-slow" />
                <span className="text-[10px] font-bold uppercase tracking-wider">AI Script highlights</span>
              </div>
              <div className="space-y-2 text-xs text-zinc-400 leading-normal">
                <p>Welcome to the intersection of synthetic biology, machine runtime arrays and genetic architecture in 2050.</p>
                <p className="text-[10px] text-zinc-600">Pending complete script generation...</p>
              </div>
            </div>
          </aside>

          {/* Multitrack timeline preview strip (Stitch Step 5 exact replicas) */}
          <section className="col-span-12 mt-4">
            <div className="glass-card rounded-2xl p-6 overflow-hidden space-y-6">
              
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Multitrack Timeline Preview</span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase">
                    Virtual Mock
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition-all flex items-center justify-center cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={() => setPlayheadPos(playheadPos === 350 ? 550 : 350)}
                    className="text-[10px] bg-zinc-900 border border-zinc-800 hover:text-white px-2.5 py-1 text-zinc-400 rounded-lg transition-colors"
                  >
                    Reset head
                  </button>
                </div>
              </div>

              {/* Dynamic Scrollable track wrapper */}
              <div className="relative h-44 bg-zinc-950/80 rounded-xl border border-zinc-900 py-4 px-6 flex flex-col gap-4 overflow-x-auto scrollbar-hide">
                
                {/* Track 1: Seraphina */}
                <div className="flex items-center gap-4 min-w-[1000px]">
                  <div className="w-24 shrink-0 font-bold text-[10px] text-indigo-400 uppercase tracking-widest">
                    Seraphina
                  </div>
                  <div className="flex-1 flex gap-2">
                    <div className="w-[180px] h-9 bg-indigo-500/10 border border-indigo-500/30 rounded-lg flex items-center px-3 relative overflow-hidden">
                      <span className="text-[9px] font-bold text-indigo-300 relative z-10 truncate">Intro Hook</span>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-500/10 to-transparent" />
                    </div>
                    <div className="w-24 h-9"></div> {/* Spacer */}
                    <div className="w-[280px] h-9 bg-indigo-500/10 border border-indigo-500/30 rounded-lg flex items-center px-3 relative overflow-hidden">
                      <span className="text-[9px] font-bold text-indigo-300 relative z-10 truncate">Main bio-ethical question dialog</span>
                    </div>
                  </div>
                </div>

                {/* Track 2: Elias-9 */}
                <div className="flex items-center gap-4 min-w-[1000px]">
                  <div className="w-24 shrink-0 font-bold text-[10px] text-cyan-400 uppercase tracking-widest">
                    Elias-9
                  </div>
                  <div className="flex-grow flex gap-2">
                    <div className="w-[200px] h-9"></div> {/* Spacer to offset */}
                    <div className="w-[220px] h-9 bg-cyan-500/10 border border-cyan-500/30 rounded-lg flex items-center px-3 relative overflow-hidden">
                      <span className="text-[9px] font-bold text-cyan-300 relative z-10 truncate">Constitutive neural layers commentary</span>
                    </div>
                  </div>
                </div>

                {/* Track 3: Ambient FX */}
                <div className="flex items-center gap-4 min-w-[1000px]">
                  <div className="w-24 shrink-0 font-bold text-[10px] text-zinc-500 uppercase tracking-widest">
                    Ambient Sound
                  </div>
                  <div className="flex-grow h-9 border-2 border-dashed border-zinc-800 rounded-lg hover:border-indigo-500/30 transition-colors flex items-center justify-center text-[9px] text-zinc-500 uppercase tracking-wider cursor-pointer">
                    Drag custom soundtrack motifs / jingles here...
                  </div>
                </div>

                {/* Interactive Movable Playhead Line */}
                <div 
                  className="absolute top-0 bottom-0 w-0.5 bg-indigo-500 shadow-[0_0_8px_#6366f1] transition-all duration-300" 
                  style={{ left: `${playheadPos}px` }}
                >
                  <div className="absolute -top-1 -left-1.5 w-3 h-3 bg-indigo-500 rounded-full flex items-center justify-center glow-indigo">
                    <div className="w-1 h-1 bg-white rounded-full"></div>
                  </div>
                </div>

              </div>
            </div>
          </section>

        </div>
      </main>

    </div>
  );
}
