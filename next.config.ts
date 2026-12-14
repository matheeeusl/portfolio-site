import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Lets app/global-not-found.tsx serve unmatched URLs. The root layout
    // lives under the dynamic [locale] segment, so a regular app/not-found
    // would have no layout to render in.
    globalNotFound: true,
  },
};

export default nextConfig;
