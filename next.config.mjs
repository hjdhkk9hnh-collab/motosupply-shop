/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['pg', '@electric-sql/pglite'],
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: '8mb' } }
};
export default nextConfig;
