import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import parse, {
  attributesToProps,
  type DOMNode,
  type Element,
  type HTMLReactParserOptions
} from "html-react-parser";
import type { TemplatePageViewModel } from "@/features/template/types/template.types";
import { cn } from "@/shared/utils/classname";
import { normalizeAssetPath } from "@/shared/utils/routes";

type TemplatePageRendererProps = {
  page: TemplatePageViewModel;
  children?: ReactNode;
};

const DEFAULT_SIZES = "(max-width: 768px) 100vw, (max-width: 1400px) 50vw, 33vw";
const DECORATIVE_IMAGE_PATTERN =
  /shape|icon|arrow|logo|quote|pattern|play|p-absolute|tp-hero-shape|tp-breadcrumb-shape/i;

const toPositiveInt = (value: unknown) => {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return Math.round(value);
  }

  if (typeof value === "string") {
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return null;
};

export function TemplatePageRenderer({ page, children }: TemplatePageRendererProps) {
  const options: HTMLReactParserOptions = {
    replace: (domNode: DOMNode) => {
      if (domNode.type !== "tag") {
        return;
      }

      const node = domNode as Element;

      if (node.name === "script") {
        return <></>;
      }

      if (node.name === "div" && node.attribs?.id === "loading") {
        return <></>;
      }

      if (node.name !== "img") {
        return;
      }

      const rawProps = attributesToProps(node.attribs) as Record<string, unknown>;
      const imgProps = { ...rawProps };

      const normalizedSrc = normalizeAssetPath(
        typeof imgProps.src === "string" ? imgProps.src : ""
      );
      if (!normalizedSrc) {
        return <></>;
      }

      const dimensions = page.imageMetaBySrc[normalizedSrc] || {
        width: 1200,
        height: 800
      };

      const explicitWidth = toPositiveInt(imgProps.width);
      const explicitHeight = toPositiveInt(imgProps.height);
      const width = explicitWidth || dimensions.width;
      const height = explicitHeight || dimensions.height;

      const className = typeof imgProps.className === "string" ? imgProps.className : "";
      const style =
        typeof imgProps.style === "object" && imgProps.style !== null
          ? (imgProps.style as CSSProperties)
          : undefined;
      const alt =
        typeof imgProps.alt === "string" && imgProps.alt.trim().length > 0
          ? imgProps.alt
          : "Creative Studio image";

      const explicitSizes =
        typeof imgProps.sizes === "string" && imgProps.sizes.trim().length > 0
          ? imgProps.sizes
          : null;
      const isDecorativeImage =
        DECORATIVE_IMAGE_PATTERN.test(className) ||
        /\/(?:shape|icon|logo|brand)\//i.test(normalizedSrc);
      const isPriorityImage = /logo|hero|banner|tp-logo|main-thumb/i.test(className);
      const isSvg = normalizedSrc.toLowerCase().endsWith(".svg");
      const defaultSizes = isDecorativeImage ? `${Math.min(width, 320)}px` : DEFAULT_SIZES;
      const loadingProp =
        typeof imgProps.loading === "string" &&
        (imgProps.loading === "eager" || imgProps.loading === "lazy")
          ? imgProps.loading
          : "lazy";

      delete imgProps.src;
      delete imgProps.alt;
      delete imgProps.className;
      delete imgProps.style;
      delete imgProps.width;
      delete imgProps.height;
      delete imgProps.sizes;
      delete imgProps.priority;
      delete imgProps.loading;
      delete imgProps.quality;
      delete imgProps.unoptimized;
      delete imgProps.srcSet;

      return (
        <Image
          {...(imgProps as Record<string, never>)}
          src={normalizedSrc}
          alt={alt}
          width={width}
          height={height}
          sizes={explicitSizes || defaultSizes}
          className={className}
          style={style}
          priority={isPriorityImage}
          loading={isPriorityImage ? undefined : loadingProp}
          quality={isDecorativeImage ? 100 : isPriorityImage ? 90 : 80}
          unoptimized={isSvg || isDecorativeImage}
        />
      );
    }
  };

  return (
    <div className={cn("template-root", "min-h-screen")}>
      {children}
      {parse(page.bodyHtml, options)}
    </div>
  );
}
