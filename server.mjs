import express from "express";
import path from "path";
import fs from "fs";
import os from "os";
import { exec } from "child_process";
import { promisify } from "util";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pg from "pg";
import crypto from "crypto";
const { Pool } = pg;
dotenv.config();
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});
const JWT_SECRET = process.env.JWT_SECRET || "podforge-studio-default-jwt-secret";
const execAsync = promisify(exec);
const aiClient = process.env.GEMINI_API_KEY ? new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build"
    }
  }
}) : null;
async function startServer() {
  const app = express();
  const PORT = 3e3;
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));
  app.use(cookieParser(process.env.JWT_SECRET || "podforge-studio-default-jwt-secret"));
  app.use((req, res, next) => {
    res.setHeader("X-Powered-By", "PodForge AI Engine");
    next();
  });
  app.get("/api/health", (req, res) => {
    res.json({
      status: "healthy",
      service: "PodForge AI Studio Server",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      databaseConnected: !!process.env.DATABASE_URL,
      geminiKeyConfigured: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"
    });
  });
  app.get("/api/phase-check", (req, res) => {
    res.json({
      phase: 1,
      name: "Project Setup and Architecture",
      status: "Initialized",
      architecture: [
        "Express server.ts Entry Point",
        "Configured Vite ESM Middleware for local development",
        "Self-contained esbuild single-bundle production build pipeline",
        "Support for secure HTTP-only cookies, jwt, and bcrypt hashing",
        "Prisma database model stubs, ready for Neon PostgreSQL integration",
        "Modular shared type declarations defined in src/types.ts"
      ]
    });
  });
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, email, password } = req.body;
      if (!username || !email || !password) {
        return res.status(400).json({ success: false, error: "Missing required fields: username, email, and password are required." });
      }
      const existingUser = await pool.query(
        "SELECT id FROM users WHERE email = $1 OR username = $2",
        [email.toLowerCase().trim(), username.trim()]
      );
      if (existingUser.rows.length > 0) {
        return res.status(400).json({ success: false, error: "Username or Email is already registered." });
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const userId = crypto.randomUUID();
      await pool.query(
        `INSERT INTO users (id, username, email, "passwordHash", credits, plan, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
        [userId, username.trim(), email.toLowerCase().trim(), passwordHash, 500, "FREE"]
      );
      const subId = crypto.randomUUID();
      await pool.query(
        `INSERT INTO subscriptions (id, "userId", plan, status, "currentPeriodEnd", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, NOW() + INTERVAL '30 days', NOW(), NOW())`,
        [subId, userId, "FREE", "ACTIVE"]
      );
      const notifId = crypto.randomUUID();
      await pool.query(
        `INSERT INTO notifications (id, "userId", title, message, read, type, "createdAt")
         VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
        [notifId, userId, "[seed] Welcome to PodForge!", "Start creating AI-powered podcasts. Head to Studio Wizard to begin.", false, "info"]
      );
      const token = jwt.sign({ id: userId, username: username.trim(), email: email.toLowerCase().trim() }, JWT_SECRET, { expiresIn: "30d" });
      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 30 * 24 * 60 * 60 * 1e3,
        // 30 days
        sameSite: "lax"
      });
      return res.json({
        success: true,
        user: {
          id: userId,
          username: username.trim(),
          email: email.toLowerCase().trim(),
          credits: 500,
          plan: "FREE"
        }
      });
    } catch (err) {
      console.error("Registration error:", err);
      return res.status(500).json({ success: false, error: err.message || "Internal server error during registration." });
    }
  });
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, error: "Email and password are required." });
      }
      const result = await pool.query(
        `SELECT id, username, email, "passwordHash", credits, plan FROM users WHERE email = $1`,
        [email.toLowerCase().trim()]
      );
      if (result.rows.length === 0) {
        return res.status(401).json({ success: false, error: "Invalid email or password." });
      }
      const user = result.rows[0];
      if (!user.passwordHash) {
        return res.status(400).json({ success: false, error: "This account was created via OAuth/SSO. Please log in using that provider." });
      }
      const match = await bcrypt.compare(password, user.passwordHash);
      if (!match) {
        return res.status(401).json({ success: false, error: "Invalid email or password." });
      }
      const token = jwt.sign({ id: user.id, username: user.username, email: user.email }, JWT_SECRET, { expiresIn: "30d" });
      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 30 * 24 * 60 * 60 * 1e3,
        sameSite: "lax"
      });
      return res.json({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          credits: user.credits,
          plan: user.plan
        }
      });
    } catch (err) {
      console.error("Login error:", err);
      return res.status(500).json({ success: false, error: err.message || "Internal server error during login." });
    }
  });
  app.get("/api/auth/me", async (req, res) => {
    try {
      const token = req.cookies.token;
      if (!token) {
        return res.status(401).json({ success: false, error: "Not authenticated" });
      }
      const decoded = jwt.verify(token, JWT_SECRET);
      const result = await pool.query(
        `SELECT id, username, email, credits, plan FROM users WHERE id = $1`,
        [decoded.id]
      );
      if (result.rows.length === 0) {
        return res.status(401).json({ success: false, error: "User not found" });
      }
      const user = result.rows[0];
      return res.json({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          credits: user.credits,
          plan: user.plan
        }
      });
    } catch (err) {
      return res.status(401).json({ success: false, error: "Invalid token" });
    }
  });
  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token");
    return res.json({ success: true });
  });
  app.post("/api/generate-script", async (req, res, next) => {
    try {
      const { topic, tone, duration, podcastName, targetAudience } = req.body;
      if (!topic) {
        return res.status(400).json({ success: false, error: "Missing required 'topic' field." });
      }
      if (aiClient) {
        console.log(`Generating podcast script via Gemini models for topic: "${topic}"`);
        const systemPrompt = `You are a professional podcast scriptwriting assistant for PodForge AI.
Generate a structured podcast script about the user's topic for a podcast titled "${podcastName || "The Forge Show"}".
The audience is: "${targetAudience || "General Audience"}".
The voice atmosphere / tone is: "${tone || "Casual"}".
The podcast consists of two hosts:
1. Seraphina (Lead Host, smart, elegant, engaging)
2. Elias-9 (Expert Analyst, analytical, witty, insightful)

Write a sequence of conversational segments where they discuss the topic naturally, following the tone atmosphere.

The output MUST be a JSON object matching the requested schema. Do not output anything other than JSON raw text.`;
        try {
          const geminiResponse = await aiClient.models.generateContent({
            model: "gemini-3.5-flash",
            contents: `Please generate a structured script on the topic: ${topic}. Deliver approximately ${duration || 10} minutes worth of short segment interactions.`,
            config: {
              systemInstruction: systemPrompt,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  intro: { type: Type.STRING },
                  segments: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        speaker: { type: Type.STRING, description: "Must be either 'Seraphina' or 'Elias-9'" },
                        dialogue: { type: Type.STRING }
                      },
                      required: ["speaker", "dialogue"]
                    }
                  },
                  conclusion: { type: Type.STRING }
                },
                required: ["title", "intro", "segments", "conclusion"]
              }
            }
          });
          const responseText = geminiResponse.text?.trim() || "{}";
          const script = JSON.parse(responseText);
          return res.json({
            success: true,
            script,
            engine: "Gemini 3.5 Flash",
            timestamp: (/* @__PURE__ */ new Date()).toISOString()
          });
        } catch (geminiError) {
          console.warn("Gemini Service timed out or failed. Activating high-fidelity fallback...", geminiError.message);
        }
      }
      const fallbackScript = {
        title: podcastName || "The Forge Show: " + topic.substring(0, 20),
        intro: `Welcome to ${podcastName || "The Forge Show"}. In today's briefing, we analyze: "${topic}". We're speaking with our lead hosts, Seraphina and Elias-9. Let's begin.`,
        segments: [
          {
            speaker: "Seraphina",
            dialogue: `We are talking about "${topic}". Elias, when you look at this through our "${tone}" lens, what is your initial reaction?`
          },
          {
            speaker: "Elias-9",
            dialogue: `Intriguing question, Seraphina. Tailoring this for our ${targetAudience} listeners, I think the major development lies in scalability. When we look at "${topic}", we are witnessing a paradigm shift.`
          },
          {
            speaker: "Seraphina",
            dialogue: `Exactly. If that scalability thesis holds, we'll see massive adoption. But the ethical questions can\u2019t be ignored! We need to examine who actually gets to control the codebases.`
          },
          {
            speaker: "Elias-9",
            dialogue: "You're spot on. That's what makes this discussion so important. We can't let development outpace active risk models."
          }
        ],
        conclusion: `That concludes our session. Thanks for joining us in the ${podcastName || "The Forge Show"} control room. Be sure to subscribe for more updates.`
      };
      return res.json({
        success: true,
        script: fallbackScript,
        engine: "PodForge Synthetic Template Engine v1.2",
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (e) {
      next(e);
    }
  });
  app.post("/api/synthesize-podcast", async (req, res, next) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "podforge-"));
    const tmpFiles = [];
    try {
      const { title, intro, segments, conclusion } = req.body;
      const getVoice = (speaker) => speaker === "Seraphina" ? "Samantha" : "Alex";
      const allParts = [
        { speaker: "Seraphina", dialogue: intro || "" },
        ...Array.isArray(segments) ? segments : [],
        { speaker: "Seraphina", dialogue: conclusion || "" }
      ].filter((p) => p.dialogue && p.dialogue.trim().length > 0);
      console.log(`\u{1F399}\uFE0F  Synthesizing ${allParts.length} segments for podcast: "${title}"`);
      const wavFiles = [];
      for (let i = 0; i < allParts.length; i++) {
        const { speaker, dialogue } = allParts[i];
        const voice = getVoice(speaker);
        const aiffFile = path.join(tmpDir, `seg_${i}.aiff`);
        const wavFile = path.join(tmpDir, `seg_${i}.wav`);
        tmpFiles.push(aiffFile, wavFile);
        const safeDialogue = dialogue.replace(/\\/g, "").replace(/"/g, "'").replace(/`/g, "'").replace(/\$/g, "");
        await execAsync(`say -v "${voice}" -o "${aiffFile}" "${safeDialogue}"`);
        await execAsync(
          `afconvert "${aiffFile}" -o "${wavFile}" -f WAVE -d LEI16@22050`
        );
        wavFiles.push(wavFile);
      }
      const WAV_HEADER_SIZE = 44;
      const SILENCE_MS = 400;
      const SAMPLE_RATE = 22050;
      const CHANNELS = 1;
      const BYTES_PER_SAMPLE = 2;
      const silenceBytes = Buffer.alloc(
        Math.floor(SILENCE_MS / 1e3 * SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE)
      );
      const pcmBuffers = [];
      for (const wavFile of wavFiles) {
        if (!fs.existsSync(wavFile)) continue;
        const wavData = fs.readFileSync(wavFile);
        if (wavData.length > WAV_HEADER_SIZE) {
          pcmBuffers.push(wavData.slice(WAV_HEADER_SIZE));
          pcmBuffers.push(silenceBytes);
        }
      }
      const combinedPCM = Buffer.concat(pcmBuffers);
      const wavHeader = Buffer.alloc(WAV_HEADER_SIZE);
      const dataSize = combinedPCM.length;
      wavHeader.write("RIFF", 0);
      wavHeader.writeUInt32LE(36 + dataSize, 4);
      wavHeader.write("WAVE", 8);
      wavHeader.write("fmt ", 12);
      wavHeader.writeUInt32LE(16, 16);
      wavHeader.writeUInt16LE(1, 20);
      wavHeader.writeUInt16LE(CHANNELS, 22);
      wavHeader.writeUInt32LE(SAMPLE_RATE, 24);
      wavHeader.writeUInt32LE(SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE, 28);
      wavHeader.writeUInt16LE(CHANNELS * BYTES_PER_SAMPLE, 32);
      wavHeader.writeUInt16LE(BYTES_PER_SAMPLE * 8, 34);
      wavHeader.write("data", 36);
      wavHeader.writeUInt32LE(dataSize, 40);
      const finalWav = Buffer.concat([wavHeader, combinedPCM]);
      const safeTitle = (title || "podcast").replace(/[^a-zA-Z0-9_\- ]/g, "_").trim().substring(0, 50);
      console.log(`\u2705 Podcast synthesized: ${(finalWav.length / 1024).toFixed(1)} KB`);
      res.setHeader("Content-Type", "audio/wav");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${safeTitle}.wav"`
      );
      res.send(finalWav);
    } catch (err) {
      console.error("\u274C Audio synthesis error:", err.message);
      next(err);
    } finally {
      for (const f of tmpFiles) {
        try {
          fs.unlinkSync(f);
        } catch {
        }
      }
      try {
        fs.rmdirSync(tmpDir);
      } catch {
      }
    }
  });
  app.use("/api", (err, req, res, next) => {
    console.error("API Error: ", err);
    res.status(err.status || 500).json({
      success: false,
      error: err.message || "An unexpected error occurred in the audio system."
    });
  });
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in DEVELOPMENT mode with dynamic Vite HMR/midleware...");
    const vite = await createViteServer({
      configFile: false,
      root: process.cwd(),
      plugins: [
        // Dynamic import to avoid tsx ESM resolution issues
        (await import("@vitejs/plugin-react")).default(),
        (await import("@tailwindcss/vite")).default()
      ],
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== "true",
        watch: process.env.DISABLE_HMR === "true" ? null : {}
      },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in PRODUCTION mode. Serving client static files from /dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`===============================================`);
    console.log(`\u{1F399}\uFE0F  PodForge AI Studio Server active on port ${PORT}`);
    console.log(`\u{1F310} Control URL: http://localhost:${PORT}`);
    console.log(`===============================================`);
  });
}
startServer().catch((err) => {
  console.error("\u274C Failed to launch PodForge Studio server:", err);
  process.exit(1);
});
