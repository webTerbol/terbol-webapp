interface ContentSecurityPolicyOptions {
  isDevelopment?: boolean;
  cmsOrigins?: string[];
}

// Origen del CMS de produccion. Solo se usa como fallback cuando el entorno no
// define las URLs del CMS (ej. tests, o un build sin .env).
const FALLBACK_CMS_ORIGIN = "https://cms.terbolinspira.com";

function readOrigin(rawUrl: string | undefined): string | null {
  const value = rawUrl?.trim();
  if (!value) return null;

  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

/**
 * Origenes del CMS que el CSP debe permitir, derivados del entorno.
 *
 * Cada ambiente apunta a su propio CMS (produccion a `cms.`, QAS a `cmsqas.`),
 * asi que hardcodear el origen rompe el CSP en cualquier ambiente que no sea
 * produccion. Se derivan de las mismas variables que ya usan las rutas de
 * imagenes remotas, y se deduplican porque storage y api suelen compartir host.
 */
export function getCmsOrigins(
  urls: Array<string | undefined> = [
    process.env.NEXT_PUBLIC_STORAGE_URL,
    process.env.NEXT_PUBLIC_API_URL,
  ],
): string[] {
  const origins = urls
    .map(readOrigin)
    .filter((origin): origin is string => origin !== null);

  return origins.length > 0
    ? Array.from(new Set(origins))
    : [FALLBACK_CMS_ORIGIN];
}
const UNSPLASH_ORIGIN = "https://images.unsplash.com";
const LOCAL_HTTP_SOURCES = [
  "http://localhost:*",
  "http://127.0.0.1:*",
  "http://192.168.0.7:*",
];
const VIDEO_FRAME_SOURCES = [
  "https://www.youtube-nocookie.com",
  "https://www.youtube.com",
  "https://player.vimeo.com",
];

// Miniatura del facade de YouTube (carga diferida del player).
const VIDEO_THUMBNAIL_ORIGIN = "https://i.ytimg.com";

// Google Tag Manager + Google Ads (gtag.js). Necesarios para que las etiquetas
// no sean bloqueadas por el CSP.
const GOOGLE_TAG_SCRIPT_SOURCES = [
  "https://www.googletagmanager.com",
  "https://www.googleadservices.com",
  "https://googleads.g.doubleclick.net",
];
const GOOGLE_TAG_CONNECT_SOURCES = [
  "https://www.googletagmanager.com",
  "https://www.google-analytics.com",
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://googleads.g.doubleclick.net",
  "https://*.g.doubleclick.net",
  "https://www.google.com",
  "https://analytics.google.com",
  // "https://stats.g.doubleclick.net",
  // "https://www.googleadservices.com",  
];
const GOOGLE_TAG_IMG_SOURCES = [
  "https://www.googletagmanager.com",
  "https://www.google-analytics.com",
  "https://*.google-analytics.com",
  "https://googleads.g.doubleclick.net",
  "https://*.g.doubleclick.net",
  "https://www.google.com",
  "https://analytics.google.com",
  // "https://stats.g.doubleclick.net",
  // "https://www.googleadservices.com",
];
const GOOGLE_TAG_FRAME_SOURCES = [
  "https://td.doubleclick.net",
  "https://www.googletagmanager.com",
];

function createDirective(name: string, values: string[]) {
  return `${name} ${values.join(" ")}`;
}

export function createContentSecurityPolicy({
  isDevelopment = process.env.NODE_ENV !== "production",
  cmsOrigins = getCmsOrigins(),
}: ContentSecurityPolicyOptions = {}) {
  const scriptSources = [
    "'self'",
    "'unsafe-inline'",
    ...GOOGLE_TAG_SCRIPT_SOURCES,
  ];
  const connectSources = [
    "'self'",
    ...cmsOrigins,
    ...GOOGLE_TAG_CONNECT_SOURCES,
    ...LOCAL_HTTP_SOURCES,
  ];

  if (isDevelopment) {
    scriptSources.push("'unsafe-eval'");
    connectSources.push("ws:", "wss:");
  }

  const directives = [
    createDirective("default-src", ["'self'"]),
    createDirective("base-uri", ["'self'"]),
    createDirective("object-src", ["'none'"]),
    createDirective("frame-ancestors", ["'none'"]),
    createDirective("form-action", ["'self'"]),
    createDirective("script-src", scriptSources),
    createDirective("style-src", ["'self'", "'unsafe-inline'"]),
    createDirective("img-src", [
      "'self'",
      "data:",
      "blob:",
      ...cmsOrigins,
      UNSPLASH_ORIGIN,
      VIDEO_THUMBNAIL_ORIGIN,
      ...GOOGLE_TAG_IMG_SOURCES,
      ...LOCAL_HTTP_SOURCES,
    ]),
    createDirective("font-src", ["'self'", "data:"]),
    createDirective("connect-src", connectSources),
    createDirective("media-src", ["'self'", "data:", "blob:", ...cmsOrigins]),
    createDirective("frame-src", [
      "'self'",
      ...VIDEO_FRAME_SOURCES,
      ...GOOGLE_TAG_FRAME_SOURCES,
    ]),
    createDirective("manifest-src", ["'self'"]),
    createDirective("worker-src", ["'self'", "blob:"]),
  ];

  return directives.join("; ");
}

export const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: createContentSecurityPolicy(),
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), magnetometer=(), interest-cohort=()",
  },
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "X-Download-Options",
    value: "noopen",
  },
  {
    key: "X-Permitted-Cross-Domain-Policies",
    value: "none",
  },
] as const;
