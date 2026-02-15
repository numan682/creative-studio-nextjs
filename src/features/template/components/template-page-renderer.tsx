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

      if (node.name !== "img") {
        return;
      }

      const imgProps = attributesToProps(node.attribs) as {
        src?: string;
        alt?: string;
        className?: string;
        style?: CSSProperties;
        sizes?: string;
      };

      const normalizedSrc = normalizeAssetPath(imgProps.src || "");
      if (!normalizedSrc) {
        return <></>;
      }

      const dimensions = page.imageMetaBySrc[normalizedSrc] || {
        width: 1200,
        height: 800
      };

      const className = typeof imgProps.className === "string" ? imgProps.className : "";
      const alt =
        typeof imgProps.alt === "string" && imgProps.alt.trim().length > 0
          ? imgProps.alt
          : "Creative Studio image";
      const isPriorityImage = /logo|hero|banner|tp-logo|main-thumb/i.test(className);

      return (
        <Image
          src={normalizedSrc}
          alt={alt}
          width={dimensions.width}
          height={dimensions.height}
          sizes={imgProps.sizes || DEFAULT_SIZES}
          className={className}
          style={imgProps.style}
          priority={isPriorityImage}
          loading={isPriorityImage ? "eager" : "lazy"}
          quality={isPriorityImage ? 90 : 80}
          unoptimized={normalizedSrc.endsWith(".svg")}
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
