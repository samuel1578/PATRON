/** @type {import('next').NextConfig} */
const nextConfig = {
  // Image optimisation is on: responsive AVIF/WebP keeps LCP photos light on
  // mid-range Android over mobile data. SVG sources opt out per image via
  // `unoptimized` (Next never optimises SVG).
  images: {
    formats: ['image/avif', 'image/webp'],
  },
}

export default nextConfig
