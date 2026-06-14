import React, { useEffect, useRef, useState } from "react";
import { Mic, Sparkles, AudioLines, Captions, PlayCircle, ChevronsRight, Settings, Bell, HelpCircle, ArrowRight, Share, Rss, Mail } from "lucide-react";

interface LandingPageProps {
  onStart: () => void;
  onNavigate: (view: string) => void;
}

export default function LandingPage({ onStart, onNavigate }: LandingPageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Dynamic responsive space background effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const handleResize = () => {
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    // Audio node particle simulator
    const particles: Array<{ x: number; y: number; radius: number; vx: number; vy: number; alpha: number; color: string }> = [];
    const colors = ["rgba(99, 102, 241, 0.4)", "rgba(6, 182, 212, 0.4)", "rgba(239, 68, 68, 0.2)"];

    for (let i = 0; i < 35; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 3 + 1,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        alpha: Math.random() * 0.6 + 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    let time = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      time += 0.005;

      // Draw subtle aurora color flows
      const gradient = ctx.createRadialGradient(width / 2, height / 2, 10, width / 2, height / 2, Math.max(width, height));
      gradient.addColorStop(0, "rgba(9, 9, 11, 1)");
      gradient.addColorStop(0.5, "rgba(15, 12, 30, 0.15)");
      gradient.addColorStop(1, "rgba(9, 9, 11, 1)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Draw wavy ambient soundwave line backdrops
      ctx.strokeStyle = "rgba(99, 102, 241, 0.06)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x < width; x += 5) {
        const y = height / 2 + Math.sin(x * 0.003 + time * 2) * 120 * Math.cos(x * 0.001 - time);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = "rgba(6, 182, 212, 0.04)";
      ctx.beginPath();
      for (let x = 0; x < width; x += 5) {
        const y = height / 2 + Math.cos(x * 0.0025 - time * 1.5) * 80 * Math.sin(x * 0.0015 + time);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Render floating sound nodes
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#09090b] text-[#fafafa] font-sans flex flex-col overflow-x-hidden">
      {/* Background Canvas */}
      <div className="absolute inset-x-0 top-0 h-[650px] overflow-hidden -z-10 pointer-events-none">
        <canvas ref={canvasRef} className="w-full h-full opacity-70" />
        <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-[#09090b] to-transparent" />
      </div>

      {/* Top Navbar */}
      <nav className="sticky top-0 w-full z-45 flex justify-between items-center px-6 md:px-12 py-4 bg-[#09090b]/80 backdrop-blur-md border-b border-zinc-800">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate("landing")}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center glow-indigo">
              <Mic className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              PodForge <span className="text-indigo-400">AI Studio</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
            <button className="text-indigo-400 font-bold border-b-2 border-indigo-500 pb-0.5 hover:text-indigo-300 transition-colors">
              Discover
            </button>
            <button onClick={() => onNavigate("dashboard")} className="hover:text-white transition-colors">
              Workspace
            </button>
            <button className="hover:text-white transition-colors">Showcase</button>
            <button className="hover:text-white transition-colors">Pricing</button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => onNavigate("auth")}
            className="text-zinc-400 hover:text-white text-sm font-medium transition-colors cursor-pointer px-3 py-1.5"
          >
            Login
          </button>
          <button
            onClick={onStart}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-lg text-sm font-semibold transition-all glow-indigo cursor-pointer flex items-center gap-2"
          >
            Create Podcast
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="container mx-auto px-6 md:px-12 pt-16 pb-20 grid grid-cols-1 md:grid-cols-12 gap-12 items-center relative z-10">
        <div className="md:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-xs font-semibold text-indigo-400 tracking-wider">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            NEXT-GEN AI AUDIO ENGINE ACTIVE
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Turn Ideas Into <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Podcasts With AI
            </span>
          </h1>

          <p className="text-base md:text-lg text-zinc-400 max-w-xl leading-relaxed">
            PodForge AI transforms scripts, notes, or raw thoughts into professional-grade audio productions. Immersive soundscapes, realistic voices, and cinematic editing—all with the power of Gemini 1.5 Pro.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={onStart}
              className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-xl font-bold text-white transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Create Your Podcast</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button className="px-8 py-4 glass-card rounded-xl font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800/40 transition-all flex items-center justify-center gap-2 cursor-pointer">
              <PlayCircle className="w-5 h-5 text-indigo-400" />
              <span>Watch Demo</span>
            </button>
          </div>
        </div>

        {/* Hero Interactive Showcase Graphic overlay */}
        <div className="col-span-1 md:col-span-5 relative h-96 flex items-center justify-center">
          <div className="absolute inset-0 bg-indigo-600/10 rounded-full blur-3xl opacity-60 animate-pulse-ring" />
          
          {/* Main Floating Neon Core */}
          <div className="relative w-64 h-64 glass-card rounded-3xl p-6 glow-indigo flex flex-col justify-between border-indigo-500/20 active:scale-105 transition-transform">
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                <Mic className="text-indigo-400 w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-400/10 text-cyan-400 text-[10px] font-bold tracking-wider">
                ACTIVE
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-zinc-500 text-xs tracking-wider uppercase">VOICE CLONE</p>
              <h4 className="text-2xl font-black text-white">99.8% Accuracy</h4>
              <p className="text-zinc-400 text-xs">High fidelity emotional synthesis</p>
            </div>

            <div className="h-10 flex items-end gap-1 overflow-hidden opacity-85">
              <span className="w-1.5 h-4 bg-indigo-500 rounded-full animate-pulse"></span>
              <span className="w-1.5 h-8 bg-indigo-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-6 bg-cyan-400 rounded-full animate-pulse"></span>
              <span className="w-1.5 h-10 bg-indigo-500 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-7 bg-cyan-500 rounded-full animate-pulse"></span>
              <span className="w-1.5 h-4 bg-indigo-400 rounded-full animate-bounce"></span>
            </div>
          </div>

          {/* Floater 2 */}
          <div className="absolute -bottom-4 right-4 glass-card p-4 rounded-2xl border-cyan-500/20 w-44 glow-cyan animate-float">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                <AudioLines className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wide">MASTERING</p>
                <p className="text-xs font-bold text-white">THX Cinematic</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Bento Grid Feature Section */}
      <section className="container mx-auto px-6 md:px-12 py-20 border-t border-zinc-800">
        <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">Forge Your Sound</h2>
          <p className="text-sm md:text-base text-zinc-400 leading-relaxed">
            Precision tools designed for the modern audio creator. We don't just synthesise sounds; we craft immersive, rich narrative experiences.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Large Highlight Bento Item */}
          <div className="md:col-span-2 md:row-span-2 glass-card rounded-2xl p-8 flex flex-col justify-between relative overflow-hidden group hover:border-indigo-500/30 transition-all">
            <div className="absolute -right-20 -top-20 w-60 h-60 bg-indigo-600/15 rounded-full blur-3xl group-hover:scale-110 transition-transform" />
            
            <div className="space-y-4 relative z-10">
              <span className="p-3 bg-indigo-500/10 rounded-xl inline-block border border-indigo-500/20 text-indigo-400">
                <Mic className="w-6 h-6 animate-pulse" />
              </span>
              <h3 className="text-xl font-bold text-white">Script-to-Scene AI</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Provide a premise, import files, or insert raw ideas. Gemini 1.5 Pro instantly writes structured narration and dialogue tailored to custom podcast tones.
              </p>
            </div>

            <div className="pt-8 relative overflow-hidden">
              <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 text-xs font-mono space-y-2 opacity-80 group-hover:opacity-100 transition-all">
                <div className="flex gap-2"><span className="text-indigo-400 font-bold">Seraphina:</span> <span>"Welcome back. Today, we delve into space exploration."</span></div>
                <div className="flex gap-2"><span className="text-cyan-400 font-bold">Elias-9:</span> <span>"Indeed. The cosmic background radiation offers a roadmap."</span></div>
              </div>
            </div>
          </div>

          {/* Medium Bento Item */}
          <div className="md:col-span-2 bg-[#111114] border border-zinc-800 rounded-2xl p-6 flex flex-col justify-between hover:border-indigo-500/20 transition-all">
            <div className="flex items-start justify-between">
              <div className="space-y-2 max-w-sm">
                <h4 className="font-bold text-white text-base">Neural Voice Lab</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Generate hyper-realistic synthetic voices that sound indistinguishable from humans. Change emotions, control speech rate, and preview mappings on the fly.
                </p>
              </div>
              <span className="p-2.5 bg-indigo-500/10 rounded-lg text-indigo-400">
                <Sparkles className="w-5 h-5" />
              </span>
            </div>

            <div className="flex gap-2 pt-4 flex-wrap">
              <span className="px-2.5 py-1 text-[10px] font-bold bg-zinc-800 text-zinc-300 rounded-lg">Default</span>
              <span className="px-2.5 py-1 text-[10px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-lg">Enthusiastic</span>
              <span className="px-2.5 py-1 text-[10px] font-bold bg-zinc-800 text-zinc-300 rounded-lg">Provocative</span>
              <span className="px-2.5 py-1 text-[10px] font-bold bg-zinc-800 text-zinc-300 rounded-lg">Academic</span>
            </div>
          </div>

          {/* Small Bento Item 1 */}
          <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-6 text-center flex flex-col justify-center items-center gap-3 hover:border-cyan-500/20 transition-all cursor-pointer">
            <span className="p-3 bg-cyan-500/10 rounded-full text-cyan-400">
              <AudioLines className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs font-bold text-white tracking-wide">AUTO-MIXING</p>
              <p className="text-[10px] text-zinc-500 mt-1">Multi-track background ducking</p>
            </div>
          </div>

          {/* Small Bento Item 2 */}
          <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-6 text-center flex flex-col justify-center items-center gap-3 hover:border-indigo-500/20 transition-all cursor-pointer">
            <span className="p-3 bg-indigo-500/10 rounded-full text-indigo-400">
              <Captions className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs font-bold text-white tracking-wide">DYNAMIC CAPTIONS</p>
              <p className="text-[10px] text-zinc-500 mt-1">Word-aligned WebVTT generation</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main CTA block */}
      <section className="container mx-auto px-6 md:px-12 py-20">
        <div className="glass-card rounded-3xl p-12 text-center relative overflow-hidden border-indigo-500/10">
          <div className="absolute -top-40 -left-40 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl" />

          <div className="max-w-xl mx-auto space-y-6 relative z-10">
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">Ready to Forge Your Story?</h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Join thousands of digital creators, educators, and enterprise writers who are transforming scripts or concepts into highly engaging podcast episodes in minutes.
            </p>

            <div className="flex gap-4 justify-center pt-2">
              <button
                onClick={onStart}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-lg text-sm font-semibold transition-all shadow-lg shadow-indigo-600/20 cursor-pointer"
              >
                Get Started Free
              </button>
              <button className="px-6 py-3 border border-zinc-700 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-all">
                View Plans
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-800 bg-[#09090b] py-12 text-zinc-500 text-sm">
        <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <span className="font-bold text-lg text-white">PodForge AI</span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Elevating and custom-tailoring narrative voice productions through state-of-the-art AI. Built for studio visionaries.
            </p>
          </div>

          <div>
            <h5 className="font-bold text-zinc-300 text-xs uppercase tracking-wider mb-4">Product</h5>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li><a href="#" className="hover:text-indigo-400 transition-colors">Neural Voice Lab</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition-colors">Script Studio</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition-colors">Pricing Structure</a></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-zinc-300 text-xs uppercase tracking-wider mb-4">Resources</h5>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li><a href="#" className="hover:text-indigo-400 transition-colors">Production Blog</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition-colors">API Docs</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition-colors">Creative Guide</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h5 className="font-bold text-zinc-300 text-xs uppercase tracking-wider mb-4">Connect</h5>
            <div className="flex gap-4">
              <button className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-indigo-400 transition-colors">
                <Rss className="w-4 h-4" />
              </button>
              <button className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-indigo-400 transition-colors">
                <Mail className="w-4 h-4" />
              </button>
              <button className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-indigo-400 transition-colors">
                <Share className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-6 md:px-12 mt-12 pt-6 border-t border-zinc-800/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
          <span>&copy; 2026 PodForge AI Studio. All intellectual assets secure.</span>
          <div className="flex gap-6">
            <a href="#" className="hover:underline">Privacy Charter</a>
            <a href="#" className="hover:underline">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
