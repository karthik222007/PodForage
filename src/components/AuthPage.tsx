import React, { useState } from "react";
import { Mail, Lock, User, Sparkles, Sliders, Eye, EyeOff } from "lucide-react";

interface AuthPageProps {
  onLogin: (username: string) => void;
  onNavigate: (view: string) => void;
}

export default function AuthPage({ onLogin, onNavigate }: AuthPageProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint = isSignUp ? "/api/auth/register" : "/api/auth/login";
      const payload = isSignUp 
        ? { username: username.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Authentication failed. Please check your credentials.");
      }

      setLoading(false);
      onLogin(data.user.username);
    } catch (err: any) {
      setLoading(false);
      setError(err.message || "An unexpected error occurred.");
    }
  };


  return (
    <main className="flex h-screen w-full bg-[#09090b] text-[#fafafa] font-sans overflow-hidden">
      {/* Left Section: Immersive Studio Illustration (Stitch Replica) */}
      <section className="hidden lg:flex flex-1 relative items-center justify-center bg-radial from-zinc-900 to-zinc-950 overflow-hidden border-r border-zinc-800/80">
        <div className="absolute inset-0 z-0">
          <img
            className="w-full h-full object-cover opacity-20 grayscale brightness-50"
            alt="PodForge AI recording studio workstation"
            src="https://images.unsplash.com/photo-1590602847861-f357a9332bbc?q=80&w=1000&auto=format&fit=crop"
          />
        </div>

        {/* Animated HUD Waveforms Overlay on Left Section */}
        <div className="relative z-10 w-full max-w-2xl px-12 space-y-6 text-center">
          <div className="flex items-end gap-1.5 h-28 justify-center mb-8">
            <div className="w-1.5 bg-indigo-500 rounded-full animate-pulse h-10"></div>
            <div className="w-1.5 bg-cyan-400 rounded-full animate-bounce h-24"></div>
            <div className="w-1.5 bg-indigo-400 rounded-full animate-pulse h-16"></div>
            <div className="w-1.5 bg-cyan-500 rounded-full animate-bounce h-12"></div>
            <div className="w-1.5 bg-indigo-500 rounded-full animate-pulse h-28"></div>
            <div className="w-1.5 bg-indigo-400 rounded-full animate-pulse h-14"></div>
            <div className="w-1.5 bg-cyan-400 rounded-full animate-bounce h-20"></div>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent tracking-tight">
              PodForge AI
            </h1>
            <p className="text-sm md:text-base text-zinc-400 max-w-sm mx-auto leading-relaxed">
              Where visionary audio production meets the next generation of artificial intelligence.
            </p>
          </div>

          <div className="pt-6 flex justify-center">
            <div className="flex -space-x-3">
              <div className="w-9 h-9 rounded-full border-2 border-[#09090b] overflow-hidden">
                <img
                  className="w-full h-full object-cover"
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop"
                  alt="Audio Creator"
                />
              </div>
              <div className="w-9 h-9 rounded-full border-2 border-[#09090b] overflow-hidden">
                <img
                  className="w-full h-full object-cover"
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop"
                  alt="Podcaster"
                />
              </div>
              <div className="w-9 h-9 rounded-full border-2 border-[#09090b] overflow-hidden bg-zinc-800 flex items-center justify-center text-[10px] font-bold">
                +2k
              </div>
            </div>
          </div>
          <p className="text-[10px] font-bold text-zinc-500 tracking-widest uppercase">
            JOIN THE CREATOR ELITE
          </p>
        </div>
      </section>

      {/* Right Section: Interactive Login Card */}
      <section className="w-full lg:w-[500px] flex flex-col justify-between p-8 bg-[#09090b] relative">
        <div className="absolute top-1/4 -right-10 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 -left-10 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Small Home Nav Icon */}
        <div className="flex justify-between items-center relative z-10 mb-8 cursor-pointer" onClick={() => onNavigate("landing")}>
          <span className="font-bold text-sm tracking-widest text-zinc-500 hover:text-white uppercase">
            &larr; BACK TO STATION
          </span>
        </div>

        {/* Login Area */}
        <div className="w-full max-w-sm mx-auto my-auto glass-card p-8 rounded-2xl shadow-xl relative z-10">
          <div className="mb-6 space-y-1">
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {isSignUp ? "Forge Your Account" : "Welcome Back"}
            </h2>
            <p className="text-xs text-zinc-400">
              {isSignUp ? "Get instant access to AI Audio Synthesis tools" : "Access your studio workstation"}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-950/40 border border-red-500/30 text-red-400 text-xs rounded-lg font-medium leading-relaxed">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {isSignUp && (
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider" htmlFor="username">
                  CREATOR CALLSIGN / USERNAME
                </label>
                <div className="relative border border-zinc-800 bg-[#111114] focus-within:border-indigo-500 rounded-lg transition-all duration-300">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-transparent border-none py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-0 placeholder:text-zinc-600"
                    placeholder="Your callsign"
                    required
                  />
                </div>
              </div>
            )}

            {/* Email Address */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider" htmlFor="email">
                EMAIL ADDRESS
              </label>
              <div className="relative border border-zinc-800 bg-[#111114] focus-within:border-indigo-500 rounded-lg transition-all duration-300">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-none py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-0 placeholder:text-zinc-600"
                  placeholder="name@studio.ai"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider" htmlFor="password">
                  PASSWORD
                </label>
                {!isSignUp && (
                  <a
                    href="#"
                    className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors tracking-wider uppercase"
                  >
                    FORGOT?
                  </a>
                )}
              </div>
              <div className="relative border border-zinc-800 bg-[#111114] focus-within:border-indigo-500 rounded-lg transition-all duration-300">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent border-none py-2.5 pl-10 pr-10 text-sm text-white focus:outline-none focus:ring-0 placeholder:text-zinc-600"
                  placeholder="••••••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Options */}
            <div className="flex items-center gap-2">
              <input
                id="remember"
                type="checkbox"
                defaultChecked
                className="w-4 h-4 rounded bg-zinc-900 border-zinc-800 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="remember" className="text-xs text-zinc-400 cursor-pointer">
                Keep me logged in
              </label>
            </div>

            {/* Login/Signup Submission */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-50 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition-all glow-indigo cursor-pointer flex justify-center items-center gap-2"
            >
              {loading ? (
                <span>INITIALIZING ENGINE...</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{isSignUp ? "REGISTER WORKSTATION" : "ENTER CONTROL ROOM"}</span>
                </>
              )}
            </button>
          </form>

          {/* Social Auth SSO Integration Area */}
          <div className="mt-6 pt-6 border-t border-zinc-800/80 space-y-4">
            <p className="text-center text-[10px] text-zinc-500 font-bold tracking-widest uppercase">
              OR CONTINUE WITH
            </p>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => onLogin("GoogleUser")}
                className="flex items-center justify-center gap-2 py-2 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800/60 transition-colors text-xs font-semibold hover:text-white cursor-pointer text-zinc-300"
              >
                <img
                  alt="Google"
                  className="w-4 h-4 filter brightness-90"
                  src="https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?q=80&w=60&auto=format&fit=crop"
                />
                <span>GOOGLE</span>
              </button>
              <button
                type="button"
                onClick={() => onLogin("FederatedEmployee")}
                className="flex items-center justify-center gap-2 py-2 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800/60 transition-colors text-xs font-semibold hover:text-white cursor-pointer text-zinc-300"
              >
                <Sliders className="w-4 h-4 text-zinc-400" />
                <span>SSO Link</span>
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-zinc-400">
            {isSignUp ? "Already registered helper? " : "New to the forge? "}
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              type="button"
              className="text-indigo-400 font-bold hover:underline"
            >
              {isSignUp ? "Sign In" : "Apply for Access"}
            </button>
          </p>
        </div>

        {/* Footer inside splitscreen split */}
        <footer className="mt-8 flex justify-center gap-6 text-[10px] text-zinc-500 font-bold tracking-widest uppercase opacity-60">
          <a className="hover:text-white transition-colors" href="#">
            PRIVACY
          </a>
          <a className="hover:text-white transition-colors" href="#">
            TERMS
          </a>
          <a className="hover:text-white transition-colors" href="#">
            SUPPORT
          </a>
        </footer>
      </section>
    </main>
  );
}
