import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache: the pages are static or client-rendered and both API routes read the query string,
// so nothing is revalidated. Add a KV cache here if a page starts to use ISR.
export default defineCloudflareConfig();
