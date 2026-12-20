import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// No ISR here, so prerendered pages are served straight from the assets.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
