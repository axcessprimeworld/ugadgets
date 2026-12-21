/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Product photos are resized in the browser first, this is only a safety margin.
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
