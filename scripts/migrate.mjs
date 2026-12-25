import { readFile } from "node:fs/promises";
import { connect } from "./client.mjs";

const services = [
  ["social-media-growth", "Social Media Growth", "A joined-up growth plan for every platform your audience actually uses.", "Audience and account review\nPlatform priorities and targets\nPosting plan you can sustain\nRegular performance reports"],
  ["digital-marketing", "Digital Marketing", "Campaigns that connect your content to enquiries, sign-ups and sales.", "Campaign planning and messaging\nPaid social strategy\nLanding page recommendations\nAdvertising budget billed separately"],
  ["content-growth", "Content Growth", "Sharper ideas, stronger openings and formats people come back for.", "Topic and format research\nHooks, titles and captions\nContent calendar\nReview of what held attention"],
  ["youtube-channel-growth", "YouTube Channel Growth", "Work on the things viewers respond to: topic, title, thumbnail and retention.", "Channel and video audit\nTitle and thumbnail direction\nRetention analysis\nShorts and long-form planning"],
  ["instagram-growth", "Instagram Growth", "A clear profile, consistent Reels and content worth sharing.", "Profile and bio review\nReels and carousel planning\nCaption and hashtag guidance\nMonthly insight review"],
  ["facebook-growth", "Facebook Growth", "Bring a quiet Page back to life and build an audience that takes part.", "Page review\nVideo and post planning\nCommunity engagement plan\nPage insight reports"],
  ["social-media-consultation", "Social Media Consultation", "A one-to-one session with the founder about your accounts and next steps.", "Your questions answered directly\nHonest view of what is realistic\nPrioritised action list\nAvailable in any time zone"],
  ["account-recovery-assistance", "Disabled Account Recovery Assistance", "Guidance through Meta's official appeal process for Facebook and Instagram.", "Review of the notice you received\nHelp preparing a clear appeal\nOfficial Meta channels only\nNo recovery guarantee"],
];
// Drafts only: hidden from the public site until the founder records evidence and publishes them.
const drafts = [
  ["Combined views across managed content", "Content Growth", "30 million views"],
  ["Channels reaching 100K subscribers", "YouTube Channel Growth", "100K subscribers"],
];

const db = await connect();
try {
  await db.query("BEGIN");
  await db.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
  const seeded = await db.query("SELECT 1 FROM content WHERE key='_seeded'");
  if (!seeded.rowCount) {
    for (const [i, s] of services.entries())
      await db.query("INSERT INTO services (slug,title,summary,points,sort) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING", [...s, i + 1]);
    for (const [i, p] of drafts.entries())
      await db.query("INSERT INTO portfolio (title,category,metric,sort) VALUES ($1,$2,$3,$4)", [...p, i + 1]);
    await db.query("INSERT INTO content VALUES ('_seeded','1')");
  }
  await db.query("COMMIT");
  console.log("Database is ready.");
} catch (e) {
  await db.query("ROLLBACK");
  throw e;
} finally {
  await db.end();
}
