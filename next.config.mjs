import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

const getSecurityHeaders = (isDev) => {
  const csp = isDev
    ? [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: data: http: https:",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: http: https:",
        "font-src 'self' data:",
        "connect-src 'self' ws: wss: http: https:",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'"
      ].join("; ")
    : [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'"
      ].join("; ");

  return [
    {
      key: "Content-Security-Policy",
      value: csp
    },
    {
      key: "X-Frame-Options",
      value: "DENY"
    },
    {
      key: "X-Content-Type-Options",
      value: "nosniff"
    },
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin"
    },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()"
    }
  ];
};

export default function nextConfig(phase) {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  const securityHeaders = getSecurityHeaders(isDev);

  return {
    reactStrictMode: true,
    poweredByHeader: false,
    compress: true,
    images: {
      formats: ["image/avif", "image/webp"],
      qualities: [75, 80, 90, 100]
    },
    async headers() {
      return [
        {
          source: "/(.*)",
          headers: securityHeaders
        }
      ];
    }
  };
}
