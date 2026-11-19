import assert from "node:assert/strict";
import { test } from "node:test";
import { getVideoEmbedUrl, resolvePromoterAsset } from "./cmsPromoter";

test("getVideoEmbedUrl usa embed_url del CMS tal cual", () => {
  assert.equal(
    getVideoEmbedUrl(
      "https://youtu.be/GCjAJC3IrV4",
      "https://www.youtube.com/embed/GCjAJC3IrV4",
      "GCjAJC3IrV4",
    ),
    "https://www.youtube.com/embed/GCjAJC3IrV4",
  );
});

test("getVideoEmbedUrl usa video_id cuando no hay embed_url", () => {
  assert.equal(
    getVideoEmbedUrl("https://youtu.be/GCjAJC3IrV4", null, "GCjAJC3IrV4"),
    "https://www.youtube-nocookie.com/embed/GCjAJC3IrV4",
  );
});

test("getVideoEmbedUrl parsea los enlaces de YouTube habituales", () => {
  const expected = "https://www.youtube-nocookie.com/embed/GCjAJC3IrV4";

  assert.equal(getVideoEmbedUrl("https://youtu.be/GCjAJC3IrV4"), expected);
  assert.equal(
    getVideoEmbedUrl("https://www.youtube.com/watch?v=GCjAJC3IrV4"),
    expected,
  );
  assert.equal(
    getVideoEmbedUrl("https://m.youtube.com/watch?v=GCjAJC3IrV4&t=12"),
    expected,
  );
  assert.equal(
    getVideoEmbedUrl("https://www.youtube.com/shorts/GCjAJC3IrV4"),
    expected,
  );
  assert.equal(
    getVideoEmbedUrl("https://www.youtube.com/embed/GCjAJC3IrV4"),
    expected,
  );
});

test("getVideoEmbedUrl devuelve null cuando el video no es de YouTube", () => {
  assert.equal(getVideoEmbedUrl("https://cdn.terbolinspira.com/videos/rol.mp4"), null);
  assert.equal(getVideoEmbedUrl("https://notoutube.com/watch?v=abc"), null);
  assert.equal(getVideoEmbedUrl("no-es-una-url"), null);
});

test("getVideoEmbedUrl devuelve null cuando no hay video", () => {
  assert.equal(getVideoEmbedUrl(null, null, null), null);
  assert.equal(getVideoEmbedUrl("", "", ""), null);
  assert.equal(getVideoEmbedUrl(undefined), null);
});

test("resolvePromoterAsset sin fallback devuelve vacio cuando no hay imagen", () => {
  assert.equal(resolvePromoterAsset(null, ""), "");
  assert.equal(resolvePromoterAsset("   ", ""), "");
  assert.ok(resolvePromoterAsset("promoter/meaning/rol.webp", ""));
});
