import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `npm run build` writes the finished site to out/, ready for any static host.
  output: "export",
  // Each page becomes a folder with an index.html, so plain web servers find it.
  trailingSlash: true,
  // The site has an Arabic and an English root layout, so the 404 page stands on its own.
  experimental: { globalNotFound: true },
  devIndicators: false,
};

export default nextConfig;
