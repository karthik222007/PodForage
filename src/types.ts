/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// User & Auth Types
export enum SubscriptionPlan {
  FREE = "FREE",
  PRO = "PRO",
  ENTERPRISE = "ENTERPRISE",
}

export interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
  credits: number; // minutes or synthetic tokens
  plan: SubscriptionPlan;
  createdAt: string;
  updatedAt: string;
}

// Podcast Templates Type
export enum PodcastTemplate {
  EDUCATIONAL = "Educational",
  NEWS = "News",
  INTERVIEW = "Interview",
  STARTUP_PITCH = "Startup Pitch",
  MOTIVATIONAL = "Motivational",
  TRUE_CRIME = "True Crime",
}

export enum PodcastTone {
  PROVOCATIVE = "Provocative",
  ACADEMIC = "Academic",
  CASUAL = "Casual",
  DRAMATIC = "Dramatic",
  WITTY = "Witty",
  SUSPENSEFUL = "Suspenseful",
}

// Voice Configuration Interface
export interface VoiceConfig {
  speakerName: string; // e.g. "Seraphina", "Elias-9"
  voiceId: string;    // ElevenLabs / Vertex Voice ID
  previewUrl?: string; 
  emotion: string;     // e.g., default, happy, enthusiastic, professional
}

// AI Dialogue Segment
export interface DialogueSegment {
  speaker: string;
  dialogue: string;
}

// AI Generated Podcast Script Structure
export interface PodcastScript {
  title: string;
  intro: string;
  segments: DialogueSegment[];
  conclusion: string;
}

// Project Interface
export interface Project {
  id: string;
  name: string;
  topic: string;
  tone: PodcastTone;
  duration: number; // proposed minutes
  language: string;  // e.g. "English"
  numberOfHosts: number; 
  template: PodcastTemplate;
  voiceConfig: VoiceConfig[]; // mappings for each speaker
  script?: PodcastScript;     // generated JSON script
  musicVolume?: number;       // background music volume (0 - 1)
  backgroundMusicId?: string; // id of background song track
  audioUrl?: string;          // mixed output Cloudinary URL
  coverUrl?: string;          // cover art Cloudinary URL
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// Mixed Down Episode
export interface Episode {
  id: string;
  projectId: string;
  title: string;
  audioUrl: string;
  durationSeconds: number;
  fileSize?: number;
  createdAt: string;
  updatedAt: string;
}

// Usage Metric Log
export enum UsageType {
  SCRIPT_GEN = "SCRIPT_GENERATION",
  VOICE_SYNTH = "VOICE_SYNTHESIS",
  MIXING = "AUDIO_MIXING",
}

export interface Usage {
  id: string;
  userId: string;
  type: UsageType;
  amount: number; // e.g. credits or minutes consumed
  metadata?: Record<string, any>;
  createdAt: string;
}

// Real-time notification
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  type: "info" | "success" | "warning" | "error";
  createdAt: string;
}

// Subscription Metadata
export interface Subscription {
  id: string;
  userId: string;
  plan: SubscriptionPlan;
  status: "ACTIVE" | "PAST_DUE" | "CANCELED";
  currentPeriodEnd: string;
  createdAt: string;
}
