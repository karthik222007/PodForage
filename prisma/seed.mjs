// PodForge AI Studio — Database Seed Script
// Seeds demo data: users, projects, episodes, usage logs, notifications, subscriptions

import pkg from "pg";
const { Client } = pkg;

const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function seed() {
  await client.connect();
  console.log("✅ Connected to Supabase PostgreSQL\n");

  // ─── Clear existing seed data ───────────────────────────────────────────────
  await client.query(`
    DELETE FROM notifications WHERE title LIKE '%[seed]%';
    DELETE FROM usage_logs WHERE metadata::text LIKE '%seeded%';
    DELETE FROM episodes WHERE title LIKE '%[Demo]%';
    DELETE FROM projects WHERE name LIKE '%[Demo]%';
    DELETE FROM subscriptions WHERE "stripeCustomerId" LIKE 'seed_%';
    DELETE FROM users WHERE email LIKE '%@podforge-demo.ai';
  `);
  console.log("🧹 Cleared old seed data");

  // ─── Users ──────────────────────────────────────────────────────────────────
  const usersResult = await client.query(`
    INSERT INTO users (id, username, email, "passwordHash", "avatarUrl", credits, plan, "createdAt", "updatedAt")
    VALUES
      (
        'user_seraphina_001',
        'seraphina_host',
        'seraphina@podforge-demo.ai',
        '$2b$10$examplehashedpassword123',
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100',
        4200, 'PRO',
        NOW() - INTERVAL '30 days', NOW()
      ),
      (
        'user_elias_002',
        'elias_9',
        'elias@podforge-demo.ai',
        '$2b$10$examplehashedpassword456',
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100',
        1800, 'FREE',
        NOW() - INTERVAL '15 days', NOW()
      ),
      (
        'user_creator_003',
        'koushik_creator',
        'koushik@podforge-demo.ai',
        '$2b$10$examplehashedpassword789',
        NULL,
        500, 'FREE',
        NOW() - INTERVAL '2 days', NOW()
      )
    ON CONFLICT (email) DO NOTHING
    RETURNING id, username, email, plan;
  `);
  console.log("👤 Seeded users:", usersResult.rows.map(r => r.username).join(", "));

  // ─── Subscriptions ──────────────────────────────────────────────────────────
  await client.query(`
    INSERT INTO subscriptions (id, "userId", plan, status, "currentPeriodEnd", "stripeCustomerId", "stripePriceId", "createdAt", "updatedAt")
    VALUES
      (
        'sub_001', 'user_seraphina_001', 'PRO', 'ACTIVE',
        NOW() + INTERVAL '25 days',
        'seed_cus_seraphina_pro', 'seed_price_pro_monthly',
        NOW() - INTERVAL '5 days', NOW()
      ),
      (
        'sub_002', 'user_elias_002', 'FREE', 'ACTIVE',
        NOW() + INTERVAL '30 days',
        'seed_cus_elias_free', NULL,
        NOW() - INTERVAL '15 days', NOW()
      ),
      (
        'sub_003', 'user_creator_003', 'FREE', 'ACTIVE',
        NOW() + INTERVAL '30 days',
        'seed_cus_koushik_free', NULL,
        NOW() - INTERVAL '2 days', NOW()
      )
    ON CONFLICT ("userId") DO NOTHING;
  `);
  console.log("💳 Seeded subscriptions");

  // ─── Projects ───────────────────────────────────────────────────────────────
  await client.query(`
    INSERT INTO projects (id, name, topic, tone, duration, language, "numberOfHosts", template, status, script, "voiceConfig", "audioUrl", "coverUrl", "userId", "createdAt", "updatedAt")
    VALUES
      (
        'proj_001',
        '[Demo] The AI Revolution Ep. 12',
        'The future of artificial intelligence and its societal impact in 2025',
        'PROVOCATIVE', 25, 'English', 2, 'EDUCATIONAL', 'Live',
        '{"title":"The AI Revolution","intro":"Welcome to The Forge Show.","segments":[{"speaker":"Seraphina","dialogue":"AI is reshaping every industry."},{"speaker":"Elias-9","dialogue":"The implications are profound and far-reaching."}],"conclusion":"Thanks for tuning in."}',
        '[{"speakerName":"Seraphina","voiceId":"samantha","emotion":"professional"},{"speakerName":"Elias-9","voiceId":"alex","emotion":"analytical"}]',
        'https://res.cloudinary.com/demo/audio/episode_12.mp3',
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400',
        'user_seraphina_001',
        NOW() - INTERVAL '7 days', NOW() - INTERVAL '6 days'
      ),
      (
        'proj_002',
        '[Demo] Deep Space Narratives',
        'The search for extraterrestrial life and the Fermi Paradox explained',
        'DRAMATIC', 20, 'English', 2, 'EDUCATIONAL', 'Ready',
        '{"title":"Deep Space Narratives","intro":"Journey with us to the cosmos.","segments":[{"speaker":"Seraphina","dialogue":"The Fermi Paradox haunts astronomers worldwide."},{"speaker":"Elias-9","dialogue":"If life is common, where is everyone?"}],"conclusion":"The universe awaits."}',
        '[{"speakerName":"Seraphina","voiceId":"samantha","emotion":"dramatic"},{"speakerName":"Elias-9","voiceId":"alex","emotion":"curious"}]',
        NULL,
        'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400',
        'user_seraphina_001',
        NOW() - INTERVAL '3 days', NOW() - INTERVAL '2 days'
      ),
      (
        'proj_003',
        '[Demo] Future Sounds Weekly',
        'Emerging music production technologies powered by AI',
        'CASUAL', 15, 'English', 2, 'NEWS', 'Draft',
        NULL, NULL, NULL,
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400',
        'user_elias_002',
        NOW() - INTERVAL '1 day', NOW()
      ),
      (
        'proj_004',
        '[Demo] Startup Pitch Masters',
        'How to pitch your startup idea in under 3 minutes to angel investors',
        'PROVOCATIVE', 10, 'English', 2, 'STARTUP_PITCH', 'Live',
        '{"title":"Startup Pitch Masters","intro":"Pitch or die.","segments":[{"speaker":"Seraphina","dialogue":"Your pitch deck is your first impression."},{"speaker":"Elias-9","dialogue":"Investors fund teams, not just ideas."}],"conclusion":"Go build something great."}',
        '[{"speakerName":"Seraphina","voiceId":"samantha","emotion":"enthusiastic"},{"speakerName":"Elias-9","voiceId":"alex","emotion":"professional"}]',
        'https://res.cloudinary.com/demo/audio/startup_pitch.mp3',
        'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400',
        'user_creator_003',
        NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day'
      )
    ON CONFLICT (id) DO NOTHING;
  `);
  console.log("📻 Seeded projects (4)");

  // ─── Episodes ───────────────────────────────────────────────────────────────
  await client.query(`
    INSERT INTO episodes (id, title, "audioUrl", "durationSeconds", "fileSize", "downloadCount", "projectId", "userId", "createdAt", "updatedAt")
    VALUES
      (
        'ep_001',
        '[Demo] The AI Revolution - Final Master',
        'https://res.cloudinary.com/demo/audio/ep_ai_revolution_12.mp3',
        1542, 24672000, 248,
        'proj_001', 'user_seraphina_001',
        NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days'
      ),
      (
        'ep_002',
        '[Demo] Startup Pitch Masters - Full Episode',
        'https://res.cloudinary.com/demo/audio/startup_pitch_v2.mp3',
        612, 9792000, 87,
        'proj_004', 'user_creator_003',
        NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'
      )
    ON CONFLICT (id) DO NOTHING;
  `);
  console.log("🎙️  Seeded episodes (2)");

  // ─── Usage Logs ─────────────────────────────────────────────────────────────
  await client.query(`
    INSERT INTO usage_logs (id, "userId", type, amount, metadata, "createdAt")
    VALUES
      ('ul_001', 'user_seraphina_001', 'SCRIPT_GENERATION', 50, '{"topic":"AI Revolution","model":"gemini","seeded":true}', NOW() - INTERVAL '7 days'),
      ('ul_002', 'user_seraphina_001', 'VOICE_SYNTHESIS', 150, '{"durationSecs":1542,"voices":["Samantha","Alex"],"seeded":true}', NOW() - INTERVAL '6 days'),
      ('ul_003', 'user_seraphina_001', 'AUDIO_MIXING', 30, '{"trackCount":3,"seeded":true}', NOW() - INTERVAL '6 days'),
      ('ul_004', 'user_seraphina_001', 'SCRIPT_GENERATION', 50, '{"topic":"Deep Space Narratives","model":"gemini","seeded":true}', NOW() - INTERVAL '3 days'),
      ('ul_005', 'user_elias_002', 'SCRIPT_GENERATION', 50, '{"topic":"Future Sounds Weekly","model":"fallback","seeded":true}', NOW() - INTERVAL '1 day'),
      ('ul_006', 'user_creator_003', 'SCRIPT_GENERATION', 50, '{"topic":"Startup Pitch Masters","model":"gemini","seeded":true}', NOW() - INTERVAL '2 days'),
      ('ul_007', 'user_creator_003', 'VOICE_SYNTHESIS', 60, '{"durationSecs":612,"voices":["Samantha","Alex"],"seeded":true}', NOW() - INTERVAL '1 day')
    ON CONFLICT (id) DO NOTHING;
  `);
  console.log("📊 Seeded usage logs (7)");

  // ─── Notifications ──────────────────────────────────────────────────────────
  await client.query(`
    INSERT INTO notifications (id, "userId", title, message, read, type, "createdAt")
    VALUES
      ('notif_001', 'user_seraphina_001', '[seed] Synthesis Ready', 'Episode 12 voice rendering completed successfully. Download your WAV file now.', false, 'success', NOW() - INTERVAL '6 days'),
      ('notif_002', 'user_seraphina_001', '[seed] Weekly Insights', 'Your podcast analytics show 85% retention in Segment 2 — above average!', true, 'info', NOW() - INTERVAL '3 days'),
      ('notif_003', 'user_seraphina_001', '[seed] Pro Plan Active', 'Your PRO subscription is active. Enjoy 5,000 monthly credits.', true, 'success', NOW() - INTERVAL '5 days'),
      ('notif_004', 'user_elias_002', '[seed] Script Generated', 'Future Sounds Weekly script is ready for review in the Script Editor.', false, 'info', NOW() - INTERVAL '1 day'),
      ('notif_005', 'user_creator_003', '[seed] Welcome to PodForge!', 'Start creating AI-powered podcasts. Head to Studio Wizard to begin.', false, 'info', NOW() - INTERVAL '2 days')
    ON CONFLICT (id) DO NOTHING;
  `);
  console.log("🔔 Seeded notifications (5)");

  // ─── Summary ────────────────────────────────────────────────────────────────
  const counts = await client.query(`
    SELECT
      (SELECT COUNT(*) FROM users)         AS users,
      (SELECT COUNT(*) FROM projects)      AS projects,
      (SELECT COUNT(*) FROM episodes)      AS episodes,
      (SELECT COUNT(*) FROM usage_logs)    AS usage_logs,
      (SELECT COUNT(*) FROM notifications) AS notifications,
      (SELECT COUNT(*) FROM subscriptions) AS subscriptions;
  `);
  
  console.log("\n═══════════════════════════════════════");
  console.log("🎉  Database Seed Complete!");
  console.log("═══════════════════════════════════════");
  console.log("Table               | Rows");
  console.log("────────────────────|──────");
  const row = counts.rows[0];
  Object.entries(row).forEach(([table, count]) => {
    console.log(`${table.padEnd(19)} | ${count}`);
  });
  console.log("═══════════════════════════════════════");
  console.log("\n👉  View at: https://supabase.com/dashboard");

  await client.end();
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err.message);
  process.exit(1);
});
