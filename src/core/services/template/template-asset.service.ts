import fs from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";
import type { TemplateImageMetaDto } from "@/features/template/types/template.types";
import { normalizeAssetPath } from "@/shared/utils/routes";

const DEFAULT_IMAGE_META: TemplateImageMetaDto = {
  width: 1200,
  height: 800
};

export class TemplateAssetService {
  private readonly publicDir = path.join(process.cwd(), "public");
  private readonly dimensionCache = new Map<string, TemplateImageMetaDto>();

  public getImageMeta(src: string): TemplateImageMetaDto {
    const normalizedSrc = normalizeAssetPath(src);

    if (!normalizedSrc || normalizedSrc.startsWith("http")) {
      return DEFAULT_IMAGE_META;
    }

    const cached = this.dimensionCache.get(normalizedSrc);
    if (cached) {
      return cached;
    }

    const filePath = path.join(this.publicDir, normalizedSrc);

    if (!fs.existsSync(filePath)) {
      this.dimensionCache.set(normalizedSrc, DEFAULT_IMAGE_META);
      return DEFAULT_IMAGE_META;
    }

    try {
      const size = imageSize(fs.readFileSync(filePath));
      const meta = {
        width: size.width || DEFAULT_IMAGE_META.width,
        height: size.height || DEFAULT_IMAGE_META.height
      };
      this.dimensionCache.set(normalizedSrc, meta);
      return meta;
    } catch {
      this.dimensionCache.set(normalizedSrc, DEFAULT_IMAGE_META);
      return DEFAULT_IMAGE_META;
    }
  }

  public getImageMetaMapFromBody(bodyHtml: string) {
    const imageMetaBySrc: Record<string, TemplateImageMetaDto> = {};
    const imgSrcRegex = /<img[^>]*\ssrc=["']([^"']+)["'][^>]*>/gi;
    let match = imgSrcRegex.exec(bodyHtml);

    while (match) {
      const src = normalizeAssetPath(match[1]);
      if (src && !imageMetaBySrc[src]) {
        imageMetaBySrc[src] = this.getImageMeta(src);
      }
      match = imgSrcRegex.exec(bodyHtml);
    }

    return imageMetaBySrc;
  }
}

export const templateAssetService = new TemplateAssetService();
