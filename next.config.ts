import type { NextConfig } from "next";

// Nota: gli snapshot vengono importati come moduli JSON dai componenti, quindi
// finiscono già nel bundle della pagina. `outputFileTracingIncludes` serve solo
// per i file letti da disco a runtime: qui non ce ne sono. La vecchia voce su
// `inail-infortuni-serie.json` (178 MB) puntava a un file che nessun componente
// carica e che è escluso da git: è stata rimossa per non far tracciare in build
// un artifact inesistente in CI.
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://www.googletagmanager.com https://www.google-analytics.com; font-src 'self' data:; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://vitals.vercel-insights.com; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/api/schede-pdf/[slug]": ["./content/schede-pdf/**/*.pdf"],
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/raccontare-per-non-ripetere/:slug.pdf",
          destination: "/api/schede-pdf/:slug",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: CSP },
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
        ],
      },
    ];
  },
};

export default nextConfig;
