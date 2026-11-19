/**
 * @fileoverview RoleDescription — sección que describe el rol de la promotora.
 */

"use client";

import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { TrendingUp, Users, ShieldCheck } from "lucide-react";
import { AnimateOnScroll } from "@/components/ui/AnimateOnScroll";
import { YouTubeFacade } from "@/components/ui/YouTubeFacade";
import { cn } from "@/lib/utils";
import {
  getVideoEmbedUrl,
  isSvgAsset,
  resolvePromoterAsset,
  sortByOrder,
  type PromoterDetail,
  type PromoterSection,
} from "../../data/cmsPromoter";

interface RoleDescriptionProps {
  data?: PromoterSection;
}

function getDefaultIcon(index: number): ReactNode {
  const icons = [
    <TrendingUp key="growth" strokeWidth={1.2} size={40} />,
    <Users key="users" strokeWidth={1.2} size={40} />,
    <ShieldCheck key="shield" strokeWidth={1.2} size={40} />,
  ];

  return icons[index % icons.length];
}

function getDetailIcon(detail: PromoterDetail, index: number): ReactNode {
  const iconUrl = resolvePromoterAsset(detail.icon, "");

  if (!iconUrl) return getDefaultIcon(index);

  return (
    <Image
      src={iconUrl}
      alt=""
      width={40}
      height={40}
      unoptimized={isSvgAsset(iconUrl)}
      className="h-10 w-10 object-contain"
    />
  );
}

export function RoleDescription({ data }: RoleDescriptionProps) {
  const header = data?.header;
  const details =
    data?.details && data.details.length > 0
      ? sortByOrder(data.details)
      : [
          {
            title: "Crecimiento Profesional",
            description:
              "Accede a capacitaciones constantes y herramientas para potenciar tus habilidades de venta y liderazgo.",
          },
          {
            title: "Comunidad de Apoyo",
            description:
              "Forma parte de una red de asesores que comparten experiencias y crecen juntos hacia metas comunes.",
          },
          {
            title: "Respaldo Institucional",
            description:
              "Trabaja con productos de alta calidad respaldados por la trayectoria y ciencia de Térbol.",
          },
        ];

  const title = header?.title || "¿Qué significa ser asesor de ventas?";
  const subtitle = header?.label || header?.subtitle || "El rol de promotora";
  const legend = header?.legend || header?.description;
  // Sin fallback: si el CMS no manda imagen (y tampoco hay video) la columna 2
  // se oculta entera en vez de mostrar un placeholder.
  const imageUrl = resolvePromoterAsset(header?.image ?? header?.image_url, "");
  const videoUrl = header?.video_url?.trim() ?? "";
  const embedUrl = getVideoEmbedUrl(
    videoUrl,
    header?.embed_url,
    header?.video_id,
  );
  const hasMedia = Boolean(videoUrl || imageUrl);

  return (
    <section className="wrapper-section">
      <div className="wrapper-content">
        <div className="flex flex-col gap-6 mb-12 items-center text-center">
          <AnimateOnScroll variant="slide-up">
            <span className="text-gray-400 text-body-medium font-medium uppercase">
              {subtitle}
            </span>
          </AnimateOnScroll>
          <AnimateOnScroll variant="slide-up" delay={0.1}>
            <h2 className="heading-h3 text-foreground">{title}</h2>
          </AnimateOnScroll>
        </div>

        <AnimateOnScroll variant="fade" delay={0.2}>
          <div className="w-full bg-primary-soft-gray-light rounded-lg p-3 max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
              {/* Columna 1: Features. Si no hay media, ocupa las dos columnas. */}
              <div
                className={cn(
                  "flex flex-col justify-center px-4 py-2",
                  !hasMedia && "lg:col-span-2",
                )}
              >
                <div className="flex flex-col gap-6 py-6">
                  {details.map((item, idx) => (
                    <Fragment key={item.id ?? item.title ?? idx}>
                      <FeatureCard
                        variant="ghost"
                        icon={getDetailIcon(item, idx)}
                        title={item.title ?? ""}
                        description={item.description ?? ""}
                      />
                      {idx < details.length - 1 && (
                        <div className="w-full h-px bg-gray-100 my-2"></div>
                      )}
                    </Fragment>
                  ))}
                </div>
              </div>

              {/* Columna 2: Video o imagen. Se oculta si el CMS no manda ninguno. */}
              {hasMedia && (
                <div className="relative min-h-[400px] rounded-md overflow-hidden">
                  {videoUrl ? (
                    embedUrl ? (
                      <YouTubeFacade
                        embedUrl={embedUrl}
                        videoId={header?.video_id ?? undefined}
                        title={title}
                      />
                    ) : (
                      <video
                        className="absolute inset-0 h-full w-full object-cover"
                        src={videoUrl}
                        controls
                        playsInline
                        preload="metadata"
                      />
                    )
                  ) : (
                    <Image
                      src={imageUrl}
                      alt={title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  )}
                  {legend && (
                    // pointer-events-none: el legend no debe tapar el botón de play.
                    <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-md bg-white/70 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.12)] backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:p-6">
                      <p className="text-body-medium text-center text-balance text-gray-700">
                        {legend}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
