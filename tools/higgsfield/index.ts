// Generates one Seedance 2.5 video through Higgsfield and prints its URL. Each successful run is billed.
// Run from this folder: npm start (loads HF_CREDENTIALS, in key-id:key-secret format, from the git-ignored .env.local).
import { config, higgsfield } from "@higgsfield/client/v2";

const credentials = process.env.HF_CREDENTIALS;
if (!credentials) {
  console.error("HF_CREDENTIALS is not set. Add it to .env.local.");
  process.exit(1);
}
config({ credentials });

try {
  const result = await higgsfield.subscribe("bytedance/seedance-2.5/text-to-video", {
    input: {
      prompt: "A cinematic scene at sunset",
      duration: 5,
      resolution: "720p",
      aspect_ratio: "16:9",
    },
    withPolling: true,
  });

  const url = result.video?.url;
  if (result.status !== "completed" || !url) {
    // Covers failed, canceled and moderated (nsfw) requests.
    console.error(`Generation did not succeed: status "${result.status}", request ${result.request_id}.`);
    process.exit(1);
  }
  console.log(url);
} catch (error) {
  // Only the message: SDK errors can carry the request, including its Authorization header.
  console.error(`Request failed: ${error instanceof Error ? error.message : "unknown error"}`);
  process.exit(1);
}
