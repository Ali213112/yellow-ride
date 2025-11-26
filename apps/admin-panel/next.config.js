/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    '@yellow-ride/shared-types',
    '@yellow-ride/utils',
  ],
};

module.exports = nextConfig;

