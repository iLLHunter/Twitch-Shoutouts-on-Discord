import { readFile } from "node:fs/promises";
import { unstable_readConfig as readWranglerConfig } from "wrangler";
import { sendTestShoutout } from "./shoutout-check.js";

async function readSecrets() {
  let text;
  try {
    text = await readFile("secrets.json", "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    throw new Error("Create secrets.json with DISCORD_WEBHOOK_URL first. See the README");
  }
  try {
    return JSON.parse(text);
  } catch {
    // parser errors can quote the secrets
    throw new Error("secrets.json is not valid JSON");
  }
}

try {
  const { vars } = readWranglerConfig({ config: "wrangler.jsonc" });
  await sendTestShoutout({ ...vars, ...await readSecrets() }, process.argv[2]);
  console.log("Sent a test shoutout. Check your Discord channel.");
} catch (error) {
  console.error(`Test shoutout failed: ${error.message}`);
  process.exitCode = 1;
}
