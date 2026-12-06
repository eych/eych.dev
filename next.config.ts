import type { NextConfig } from 'next'
import { networkInterfaces } from 'node:os'

const localNetworkOrigins = Object.values(networkInterfaces())
  .flat()
  .filter((iface): iface is NonNullable<typeof iface> => iface?.family === 'IPv4' && !iface.internal)
  .map((iface) => iface.address)

const nextConfig: NextConfig = {
  allowedDevOrigins: localNetworkOrigins,
  images: {
    unoptimized: true,
  },
}

export default nextConfig
