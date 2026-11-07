/** @type {import('next').NextConfig} */
const isStandalone = process.env.BUILD_STANDALONE === "true";

const nextConfig = {
  reactStrictMode: true,
  output: isStandalone ? "standalone" : undefined,
  outputFileTracing: isStandalone,
  transpilePackages: [
    "three",
    "@react-three/fiber",
    "@react-three/drei",
    "@react-three/rapier",
  ],
};

export default nextConfig;
