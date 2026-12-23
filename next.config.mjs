const toss = process.env.BUILD_TARGET === "toss";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 토스 번들만 정적 내보내기. Vercel 빌드는 BUILD_TARGET이 없어 그대로다
  ...(toss && { output: "export", images: { unoptimized: true } }),
};

export default nextConfig;
