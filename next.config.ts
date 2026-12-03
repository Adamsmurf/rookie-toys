import type { NextConfig } from "next";

// remotePatterns is here for when images are switched to next/image and
// hotlinked from the web. The site currently uses plain <img>, which needs no config.
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
