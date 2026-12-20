import Script from "next/script";

// Cloudflare Web Analytics. Cookieless, so no consent banner. Renders
// nothing unless the site token is set at build time.
const token = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;

export function WebAnalytics() {
  if (!token) {
    return null;
  }

  return (
    <Script
      data-cf-beacon={JSON.stringify({ token })}
      defer
      src="https://static.cloudflareinsights.com/beacon.min.js"
      strategy="afterInteractive"
    />
  );
}
