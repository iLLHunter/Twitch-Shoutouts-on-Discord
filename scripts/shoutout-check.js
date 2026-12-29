import { readRoutes, sendShoutout, verifyWebhook } from "../src/services.js";

const SAMPLE_STREAMER = "Twitch";

export async function sendTestShoutout(env, destination = "list") {
  if (!["list", "mychannel"].includes(destination)) {
    throw new Error(`Unknown destination "${destination}". Use list or mychannel`);
  }
  const { listRoute, ownRoute, myChannel } = readRoutes(env);
  const own = destination === "mychannel";
  if (own && !ownRoute) throw new Error("Set MYCHANNEL in wrangler.jsonc to test your own channel's shoutout");
  const route = own ? ownRoute : listRoute;
  const request = (url, options) => fetch(url, { ...options, redirect: "manual", signal: AbortSignal.timeout(15_000) });

  const blocked = route.guildId || route.channelId ? await verifyWebhook(request, route) : null;
  const sent = blocked === null &&
    (await sendShoutout(request, route, own ? myChannel : SAMPLE_STREAMER, { test: true })).sent;
  if (!sent) throw new Error("Discord did not accept the test shoutout");
}
