import assert from "node:assert/strict";
import { test } from "node:test";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RoleDescription } from "./RoleDescription";

const VIDEO_HEADER = {
  label: "SIGNIFICADO",
  title: "¿Qué significa ser promotora?",
  legend: "Es representar una marca con propósito.",
  image: "promoter/meaning/rol.webp",
  video_url: "https://youtu.be/GCjAJC3IrV4",
  video_id: "GCjAJC3IrV4",
  embed_url: "https://www.youtube.com/embed/GCjAJC3IrV4",
};

/**
 * Renderiza a HTML con NODE_ENV=test: `next/image` valida los hostnames
 * remotos contra `next.config`, que este runner no carga (ver image-loader.js,
 * que salta esa validación cuando NODE_ENV es "test").
 */
function render(node: ReactElement): string {
  // process.env.NODE_ENV es readonly en los tipos; se muta vía un alias.
  const env = process.env as Record<string, string | undefined>;
  const previousEnv = env.NODE_ENV;
  env.NODE_ENV = "test";

  try {
    return renderToStaticMarkup(node);
  } finally {
    if (previousEnv === undefined) delete env.NODE_ENV;
    else env.NODE_ENV = previousEnv;
  }
}

test("RoleDescription muestra el video del CMS con el facade de YouTube", () => {
  const html = render(<RoleDescription data={{ header: VIDEO_HEADER }} />);

  assert.match(html, /Reproducir video/);
  assert.match(html, /i\.ytimg\.com/);
  assert.doesNotMatch(html, /<video/);
});

test("RoleDescription muestra la imagen cuando el CMS no manda video", () => {
  const html = render(
    <RoleDescription
      data={{
        header: { ...VIDEO_HEADER, video_url: null, embed_url: null, video_id: null },
      }}
    />,
  );

  assert.match(html, /<img/);
  assert.doesNotMatch(html, /Reproducir video/);
  assert.match(html, /min-h-\[400px\]/);
});

test("RoleDescription oculta la columna de media sin video ni imagen", () => {
  const html = render(
    <RoleDescription data={{ header: { title: "Rol", legend: "Leyenda" } }} />,
  );

  assert.doesNotMatch(html, /min-h-\[400px\]/);
  assert.doesNotMatch(html, /<img/);
  assert.doesNotMatch(html, /<video/);
  // Los features pasan a ocupar las dos columnas del grid.
  assert.match(html, /lg:col-span-2/);
});

test("RoleDescription usa <video> nativo cuando el video no es de YouTube", () => {
  const html = render(
    <RoleDescription
      data={{
        header: {
          ...VIDEO_HEADER,
          video_url: "https://cdn.terbolinspira.com/videos/rol.mp4",
          embed_url: null,
          video_id: null,
        },
      }}
    />,
  );

  assert.match(html, /<video[^>]+controls/);
  assert.match(html, /cdn\.terbolinspira\.com\/videos\/rol\.mp4/);
  assert.doesNotMatch(html, /Reproducir video/);
});
