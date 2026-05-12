"use client";

import type { MediaAsset } from "@/lib/types";

export function MediaHtml({ html, media }: { html: string; media: Record<string, MediaAsset> }) {
  const resolved = html
    .replace(/\[sound:([^\]]+)\]/gi, (_, filename: string) => {
      const asset = media[filename];
      return asset ? `<audio controls src="${asset.dataUrl}"></audio>` : `<span>[sound:${filename}]</span>`;
    })
    .replace(/src=["']([^"']+)["']/gi, (match, filename: string) => {
      const asset = media[filename];
      return asset ? `src="${asset.dataUrl}"` : match;
    });

  return <div className="card-html leading-8 text-slate-100" dangerouslySetInnerHTML={{ __html: resolved }} />;
}
