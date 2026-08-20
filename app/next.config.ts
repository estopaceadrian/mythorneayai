import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // darwin/arm64 + Next.js 16.3.1: SWC 네이티브 바인딩이 CodeFrameColorMode
  // enum 검증 실패로 unhandledRejection을 발생시키므로 WASM 전용 모드로 전환.
  experimental: {
    swcPlugins: [],
  },
};

export default nextConfig;
