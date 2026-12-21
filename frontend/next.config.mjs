/** @type {import('next').NextConfig} */
const envBridge = {};
for (const key of [
  "API_URL",
  "STRIPE_PUBLIC_KEY",
  "FIREBASE_API_KEY",
  "FIREBASE_AUTH_DOMAIN",
  "FIREBASE_PROJECT_ID",
  "FIREBASE_STORAGE_BUCKET",
  "FIREBASE_MESSAGING_SENDER_ID",
  "FIREBASE_APP_ID",
]) {
  const value = process.env[`NEXT_PUBLIC_${key}`] ?? process.env[`REACT_APP_${key}`];
  if (value !== undefined) {
    envBridge[`NEXT_PUBLIC_${key}`] = value;
  }
}

const nextConfig = {
  reactStrictMode: true,
  env: envBridge,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    const backendOrigin =
      process.env.API_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.REACT_APP_API_URL ||
      "http://localhost:8080";
    return [
      {
        source: "/api/:path*",
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/join-teacher",
        destination: "/teach",
        permanent: true,
      },
      {
        source: "/sign-in",
        destination: "/login",
        permanent: false,
      },
      {
        source: "/get-started",
        destination: "/register",
        permanent: false,
      },
      {
        source: "/programs",
        destination: "/courses",
        permanent: false,
      },
      {
        source: "/educators",
        destination: "/teachers",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
