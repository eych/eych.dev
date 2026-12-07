import type { NextConfig } from 'next'
import { networkInterfaces } from 'node:os'

const localNetworkOrigins = Object.values(networkInterfaces())
  .flat()
  .filter((iface): iface is NonNullable<typeof iface> => iface?.family === 'IPv4' && !iface.internal)
  .map((iface) => iface.address)

const nextConfig: NextConfig = {
  // Both off so `next dev` leaves AGENTS.md alone; the docs pointer there is hand-written.
  agentRules: false,
  allowedDevOrigins: localNetworkOrigins,
  experimental: {
    agentUpgrade: false,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
