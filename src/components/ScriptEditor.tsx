import React, { useState } from "react";
import { 
  Plus, Trash2, Volume2, Sparkles, 
  HelpCircle, Server, Laptop, Cpu, CheckCircle, Disc, Loader2, Music, Mic, Download, AlertCircle
} from "lucide-react";

interface DialogueSegment {
  speaker: "Seraphina" | "Elias-9";
  dialogue: string;
}

interface ScriptEditorProps {
  script: {
    title: string;
    intro: string;
    segments: DialogueSegment[];
    conclusion: string;
  };
  onNavigate: (view: string) => void;
}

export default function ScriptEditor({ script, onNavigate }: ScriptEditorProps) {
  const [title, setTitle] = useState(script.title || "Untitled Podcast");
  const [intro, setIntro] = useState(script.intro || "Welcome...");
  const [segments, setSegments] = useState<DialogueSegment[]>(script.segments || [
    { speaker: "Seraphina", dialogue: "Start typing your podcast dialogue here." },
  ]);
  const [conclusion, setConclusion] = useState(script.conclusion || "Thanks for listening.");

  const [playingSegmentIdx, setPlayingSegmentIdx] = useState<number | null>(null);
  const [isMastering, setIsMastering] = useState(false);
  const [masterProgress, setMasterProgress] = useState(0);
  const [masterDone, setMasterDone] = useState(false);
  const [masteringStep, setMasteringStep] = useState("");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadFilename, setDownloadFilename] = useState("podcast.wav");
  const [masterError, setMasterError] = useState<string | null>(null);

  const updateSegment = (idx: number, text: string) => {
    const updated = [...segments];
    updated[idx].dialogue = text;
    setSegments(updated);
  };

  const addSegment = (speaker: "Seraphina" | "Elias-9") => {
    setSegments([...segments, { speaker, dialogue: "New dialogue segment. Start typing here..." }]);
  };

  const removeSegment = (idx: number) => {
    setSegments(segments.filter((_, i) => i !== idx));
  };

  const playSynthesizedVoice = (idx: number) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const segment = segments[idx];
      const utterance = new SpeechSynthesisUtterance(segment.dialogue);
      const voices = window.speechSynthesis.getVoices();

      if (segment.speaker === "Seraphina") {
        const v = voices.find(v =>
          v.name.toLowerCase().includes("samantha") ||
          v.name.toLowerCase().includes("victoria") ||
          (v.lang.startsWith("en") && v.name.toLowerCase().includes("female"))
        ) || voices.find(v => v.lang.startsWith("en"));
        if (v) utterance.voice = v;
        utterance.pitch = 1.15;
        utterance.rate = 1.05;
      } else {
        const v = voices.find(v =>
          v.name.toLowerCase().includes("alex") ||
          v.name.toLowerCase().includes("daniel") ||
          v.name.toLowerCase().includes("david")
        ) || voices.find(v => v.lang.startsWith("en"));
        if (v) utterance.voice = v;
        utterance.pitch = 0.85;
        utterance.rate = 0.95;
      }

      setPlayingSegmentIdx(idx);
      utterance.onend = () => setPlayingSegmentIdx(null);
      utterance.onerror = () => setPlayingSegmentIdx(null);
      window.speechSynthesis.speak(utterance);
    } else {
      setPlayingSegmentIdx(idx);
      setTimeout(() => setPlayingSegmentIdx(null), 2500);
    }
  };

  const applyToneRewrite = (idx: number, style: string) => {
    const updated = [...segments];
    const original = updated[idx].dialogue;
    let formatted = original;
    if (style === "shorten") {
      const words = original.split(" ");
      formatted = words.length > 20 ? words.slice(0, 20).join(" ") + "..." : original;
    } else if (style === "academic") {
      formatted = "A critical ontological review clarifies: " + original;
    } else if (style === "intense") {
      formatted = "Wait! Listen carefully. " + original + " Think of the immediate consequences!";
    }
    updated[idx].dialogue = formatted;
    setSegments(updated);
  };

  /**
   * Sends the full script to the backend /api/synthesize-podcast endpoint.
   * The server uses macOS `say` + `afconvert` to produce a real WAV file
   * for each segment (different voices per speaker), combines them, and
   * returns the binary audio. The frontend then triggers a real file download.
   */
  const triggerMasterAudio = async () => {
    setIsMastering(true);
    setMasterDone(false);
    setMasterProgress(0);
    setDownloadUrl(null);
    setMasterError(null);

    const steps = [
      "Validating script structure...",
      "Synthesizing Seraphina (Samantha voice)...",
      "Synthesizing Elias-9 (Alex voice)...",
      "Combining audio segments...",
      "Encoding final WAV file...",
      "Ready to download!",
    ];

    let stepIdx = 0;
    setMasteringStep(steps[0]);

    // Animate progress bar while server is working
    const interval = setInterval(() => {
      setMasterProgress((p) => {
        if (p >= 88) return 88; // hold near 90% until API responds
        const next = p + 14;
        const si = Math.min(Math.floor((next / 90) * (steps.length - 1)), steps.length - 2);
        if (si !== stepIdx) {
          stepIdx = si;
          setMasteringStep(steps[si]);
        }
        return next;
      });
    }, 900);

    try {
      const response = await fetch("/api/synthesize-podcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, intro, segments, conclusion }),
      });

      clearInterval(interval);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({ error: "Unknown server error" }));
        throw new Error(errData.error || `Server error ${response.status}`);
      }

      // Get the WAV blob from the response
      const blob = await response.blob();

      if (blob.size < 100) {
        throw new Error("Received empty audio file from server");
      }

      // Create an object URL for the blob so the browser can download it
      const url = URL.createObjectURL(blob);
      const safeTitle = title.replace(/[^a-zA-Z0-9_\- ]/g, "_").trim().substring(0, 40);
      const filename = `${safeTitle}_podcast.wav`;

      setDownloadUrl(url);
      setDownloadFilename(filename);
      setMasterProgress(100);
      setMasteringStep("Podcast ready to download!");
      setMasterDone(true);
      setIsMastering(false);

      // Auto-trigger the download immediately
      triggerDownload(url, filename);

    } catch (err: any) {
      clearInterval(interval);
      console.error("Synthesis failed:", err);
      setMasterError(err.message || "Audio synthesis failed. Please try again.");
      setMasterProgress(0);
      setMasteringStep("");
      setIsMastering(false);
    }
  };

  const triggerDownload = (url: string, filename: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    // Small delay before removing to ensure download starts
    setTimeout(() => document.body.removeChild(a), 500);
  };

  return (
    <div className="flex h-screen w-full bg-[#09090b] text-[#fafafa] font-sans overflow-hidden">

      {/* Side Navigation Rail */}
      <aside className="w-64 border-r border-zinc-800 bg-[#09090b]/90 flex flex-col justify-between hidden md:flex transition-all">
        <div className="flex flex-col flex-grow">
          <div className="p-6 flex items-center gap-3 border-b border-zinc-900">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center glow-indigo">
              <Mic className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-base tracking-tight">
              PodForge <span className="text-zinc-500">AI</span>
            </span>
          </div>

          <div className="p-4">
            <div className="flex items-center gap-3 p-3 bg-zinc-900/60 border border-zinc-800 rounded-xl">
              <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center">
                <Laptop className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-bold text-white truncate">Script Editor</div>
                <div className="text-[10px] text-zinc-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full inline-block animate-pulse"></span>
                  Ready to compile
                </div>
              </div>
            </div>
          </div>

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
              className="w-full flex items-center gap-3 px-3 py-2.5 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg text-sm font-medium text-left transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-zinc-500" />
              <span>Studio Wizard</span>
            </button>
            <button
              onClick={() => onNavigate("script")}
              className="w-full flex items-center gap-3 px-3 py-2.5 bg-zinc-900 rounded-lg text-sm text-white font-semibold text-left transition-all cursor-pointer"
            >
              <Mic className="w-4 h-4 text-indigo-400" />
              <span>Voice Lab / Scripts</span>
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-zinc-900 text-xs">
          <button className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Support Helpdesk</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-grow flex flex-col overflow-hidden">

        {/* Header */}
        <header className="h-16 border-b border-zinc-900 flex justify-between items-center px-6 md:px-8 bg-[#09090b]">
          <div className="flex items-center gap-3 min-w-0">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-transparent border-none text-base font-extrabold text-white focus:outline-none focus:ring-0 truncate max-w-xs"
            />
            <span className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] text-zinc-400 font-bold uppercase tracking-wider shrink-0">
              Draft
            </span>
          </div>

          <button
            onClick={triggerMasterAudio}
            disabled={isMastering}
            className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:opacity-95 disabled:opacity-50 rounded-lg text-xs font-bold tracking-wider uppercase transition-all glow-indigo flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Cpu className="w-4 h-4" />
            <span>{isMastering ? "Rendering..." : "Master & Download"}</span>
          </button>
        </header>

        {/* Progress / Success / Error Panel */}
        {(masterProgress > 0 || masterError) && (
          <div className={`p-4 border-b ${masterError ? "bg-red-950/30 border-red-900/50" : "bg-zinc-950 border-zinc-900"}`}>
            <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1 flex-1">
                {masterError ? (
                  <p className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    {masterError}
                  </p>
                ) : (
                  <>
                    <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                      {masterDone ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                      )}
                      {masteringStep}
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      Server-side synthesis via macOS speech engine · Samantha + Alex voices
                    </p>
                  </>
                )}
              </div>

              {masterDone && downloadUrl ? (
                <div className="flex items-center gap-3 shrink-0">
                  <div className="p-2.5 bg-emerald-500/10 rounded-lg text-emerald-400 flex items-center gap-2 text-xs font-bold">
                    <Disc className="w-4 h-4 animate-spin-slow" />
                    <span className="max-w-[180px] truncate">{downloadFilename}</span>
                  </div>
                  <button
                    onClick={() => triggerDownload(downloadUrl, downloadFilename)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-lg text-xs text-white font-bold flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Save WAV
                  </button>
                  <button
                    onClick={() => onNavigate("dashboard")}
                    className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg hover:text-white text-xs text-zinc-300 font-semibold"
                  >
                    Dashboard
                  </button>
                </div>
              ) : !masterError ? (
                <div className="w-60 bg-zinc-900 h-2.5 rounded-full overflow-hidden shrink-0">
                  <div
                    className="bg-indigo-500 h-2.5 rounded-full transition-all duration-700"
                    style={{ width: `${masterProgress}%` }}
                  />
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* Script Editor Body */}
        <div className="flex-1 overflow-y-auto px-6 md:px-8 py-8">
          <div className="max-w-4xl mx-auto grid grid-cols-12 gap-8 items-start">

            <div className="col-span-12 lg:col-span-8 space-y-6">

              {/* Intro */}
              <div className="bg-[#111114] border border-zinc-800 p-4 rounded-xl space-y-2">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block">
                  Opening Teaser Narrative
                </label>
                <textarea
                  value={intro}
                  onChange={(e) => setIntro(e.target.value)}
                  className="w-full bg-transparent border-none text-zinc-400 text-xs focus:outline-none focus:ring-0 resize-none h-14"
                />
              </div>

              {/* Dialogue Segments */}
              <div className="space-y-4">
                {segments.map((seg, idx) => (
                  <div
                    key={idx}
                    className={`bg-[#111114] border rounded-2xl p-5 relative overflow-hidden transition-all ${
                      playingSegmentIdx === idx ? "border-indigo-500/40 glow-indigo" : "border-zinc-800"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          seg.speaker === "Seraphina"
                            ? "bg-indigo-500/10 text-indigo-400"
                            : "bg-cyan-500/10 text-cyan-400"
                        }`}>
                          {seg.speaker}
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          {seg.speaker === "Seraphina" ? "Lead Host · Samantha voice" : "Expert Analyst · Alex voice"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-zinc-500">
                        <button
                          onClick={() => playSynthesizedVoice(idx)}
                          className="p-1 hover:bg-zinc-800 hover:text-white rounded transition-colors text-xs flex items-center gap-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{playingSegmentIdx === idx ? "Voicing..." : "Preview"}</span>
                        </button>
                        <button
                          onClick={() => removeSegment(idx)}
                          className="p-1 hover:bg-zinc-800 hover:text-red-400 rounded transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <textarea
                      value={seg.dialogue}
                      onChange={(e) => updateSegment(idx, e.target.value)}
                      className="w-full bg-transparent border-none text-zinc-300 text-sm focus:outline-none focus:ring-0 resize-none h-20 leading-relaxed"
                    />

                    <div className="mt-3 pt-3 border-t border-zinc-900/60 flex flex-wrap items-center gap-2 text-[10px] font-bold text-zinc-500 uppercase">
                      <span>Assist tools:</span>
                      {["shorten", "academic", "intense"].map((style) => (
                        <button
                          key={style}
                          onClick={() => applyToneRewrite(idx, style)}
                          className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded hover:text-indigo-400 hover:border-indigo-500/30 transition-all cursor-pointer capitalize"
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Segment Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={() => addSegment("Seraphina")}
                  className="flex-1 py-3 border-2 border-dashed border-zinc-800 hover:border-indigo-500/40 rounded-xl text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Insert Seraphina block
                </button>
                <button
                  onClick={() => addSegment("Elias-9")}
                  className="flex-1 py-3 border-2 border-dashed border-zinc-800 hover:border-cyan-500/40 rounded-xl text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Insert Elias-9 block
                </button>
              </div>

              {/* Conclusion */}
              <div className="bg-[#111114] border border-zinc-800 p-4 rounded-xl space-y-2">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block">
                  Outro / Signoff
                </label>
                <textarea
                  value={conclusion}
                  onChange={(e) => setConclusion(e.target.value)}
                  className="w-full bg-transparent border-none text-zinc-400 text-xs focus:outline-none focus:ring-0 resize-none h-14"
                />
              </div>
            </div>

            {/* Right Panel */}
            <aside className="col-span-12 lg:col-span-4 space-y-6">
              <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-zinc-900 pb-3">
                  <Cpu className="text-indigo-400 w-4 h-4" />
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Voice Laboratory</h4>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1 block">
                      Background Jingle Volume
                    </label>
                    <div className="flex gap-3 items-center">
                      <Music className="w-4 h-4 text-zinc-500 shrink-0" />
                      <input type="range" defaultValue={50} className="w-full accent-indigo-500" />
                    </div>
                  </div>

                  {/* Voice info */}
                  <div className="space-y-2 pt-2 border-t border-zinc-900">
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Assigned Voices</p>
                    <div className="flex items-center gap-2 p-2 bg-indigo-500/5 border border-indigo-500/10 rounded-lg">
                      <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0">
                        <Mic className="w-3 h-3 text-indigo-400" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-white">Seraphina → Samantha</p>
                        <p className="text-[9px] text-zinc-500">macOS female · pitch +15%</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-cyan-500/5 border border-cyan-500/10 rounded-lg">
                      <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0">
                        <Mic className="w-3 h-3 text-cyan-400" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-white">Elias-9 → Alex</p>
                        <p className="text-[9px] text-zinc-500">macOS male · pitch -15%</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-900">
                    <p className="text-[10px] text-zinc-500 leading-relaxed">
                      Click <strong className="text-zinc-300">Master & Download</strong> to synthesize using macOS built-in voices and save a real <strong className="text-zinc-300">.wav</strong> audio file to your computer.
                    </p>
                  </div>
                </div>
              </div>

              {/* Download ready card */}
              {masterDone && downloadUrl && (
                <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Download Ready</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 leading-relaxed">
                    Your podcast WAV audio is ready. If the download didn't start automatically, click below.
                  </p>
                  <button
                    onClick={() => triggerDownload(downloadUrl, downloadFilename)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-lg text-xs font-bold text-white flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download Again
                  </button>
                </div>
              )}
            </aside>

          </div>
        </div>
      </main>
    </div>
  );
}
