import { isSvgAsset, resolveImageAsset } from "@/lib/image-assets";

export interface PromoterHeader {
  label?: string;
  subtitle?: string;
  title?: string;
  description?: string;
  legend?: string;
  requirement_title?: string;
  image?: string | null;
  image_url?: string | null;
  /** URL del video del CMS (YouTube o archivo directo). */
  video_url?: string | null;
  /** ID del video de YouTube, si el CMS lo manda. */
  video_id?: string | null;
  /** URL de embed de YouTube, si el CMS la manda. */
  embed_url?: string | null;
}

export interface PromoterDetail {
  id?: string | number;
  order?: string | number;
  label?: string;
  subtitle?: string;
  title?: string;
  description?: string;
  icon?: string | null;
  image?: string | null;
  image_url?: string | null;
}

export interface PromoterSection {
  header?: PromoterHeader;
  details?: PromoterDetail[];
}

export interface PromoterRequirements {
  header?: PromoterHeader;
  items?: PromoterDetail[];
}

export interface PromoterAffiliationProcess {
  header?: PromoterHeader;
  steps?: PromoterDetail[];
}

export interface PromoterSocialNetwork {
  id?: string | number;
  name?: string;
  url?: string;
  order?: string | number;
  icon?: string | null;
}

export interface PromoterPageData {
  cover_section?: PromoterSection;
  meaning?: PromoterSection;
  why_be?: PromoterSection;
  requirements?: PromoterRequirements;
  affiliation_process?: PromoterAffiliationProcess;
}

export function resolvePromoterAsset(
  path?: string | null,
  fallback = "/images/image19.png",
): string {
  return resolveImageAsset(path, fallback) ?? fallback;
}

export { isSvgAsset };

/** Extrae el ID de un enlace de YouTube (youtu.be, watch, shorts, embed). */
function extractYouTubeId(videoUrl?: string | null): string | null {
  const url = videoUrl?.trim();
  if (!url) return null;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^(www|m)\./, "");

  if (host === "youtu.be") {
    return parsed.pathname.split("/")[1] || null;
  }

  if (host !== "youtube.com" && host !== "youtube-nocookie.com") return null;

  const bySearch = parsed.searchParams.get("v");
  if (bySearch) return bySearch;

  const [, kind, id] = parsed.pathname.split("/");
  if ((kind === "embed" || kind === "shorts" || kind === "v") && id) return id;

  return null;
}

/**
 * Resuelve la URL de embed de YouTube para un video del CMS.
 *
 * Prioridad: `embed_url` → `video_id` → ID parseado de `video_url`. Devuelve
 * `null` cuando el video no es de YouTube (archivo directo, p. ej. un `.mp4`)
 * o no hay video, para que el componente elija entre el iframe y `<video>`.
 */
export function getVideoEmbedUrl(
  videoUrl?: string | null,
  embedUrl?: string | null,
  videoId?: string | null,
): string | null {
  const embed = embedUrl?.trim();
  if (embed) return embed;

  const id = videoId?.trim() || extractYouTubeId(videoUrl);
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

export function sortByOrder<T extends { order?: string | number }>(
  items?: T[] | null,
): T[] {
  if (!Array.isArray(items)) return [];

  return [...items].sort((a, b) => {
    const orderA = Number(a.order ?? 0);
    const orderB = Number(b.order ?? 0);

    return orderA - orderB;
  });
}
