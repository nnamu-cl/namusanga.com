import type { NextConfig } from "next";

// Static export: `next build` writes out/, which deploy/web_deploy.sh rsyncs to the VPS where
// Caddy serves it. trailingSlash keeps Ghost's URL shape (/blog/<slug>/ -> out/blog/<slug>/index.html).
// No server routes, no image optimiser: images come from Ghost's own resized copies under /content/.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
