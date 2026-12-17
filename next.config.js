/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  compress: true,
  images: {
    unoptimized: true,
  },
}

module.exports = nextConfig
