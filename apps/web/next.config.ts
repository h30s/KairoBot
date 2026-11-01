import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: [
    "@kairobot/ui",
    "@kairobot/api-client",
    "@kairobot/api-contract",
  ],
  output: "standalone",
  experimental: {
    agentUpgrade: "security",
  },
}

export default nextConfig
