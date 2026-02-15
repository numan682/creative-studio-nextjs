import fs from "node:fs/promises";
import path from "node:path";
import DOMPurify from "isomorphic-dompurify";
import type { TemplatePageDto } from "@/features/template/types/template.types";
import { toTemplateFileName, toTemplateRoute } from "@/shared/utils/routes";

export class TemplateRepository {
  private readonly templateDir = path.join(process.cwd(), "template-pages");

  public async getPageBySlug(slug?: string[]): Promise<TemplatePageDto | null> {
    const fileName = toTemplateFileName(slug);
    if (!fileName) {
      return null;
    }

    return this.readTemplate(fileName);
  }

  public async getAllStaticParams(): Promise<Array<{ slug?: string[] }>> {
    const entries = await fs.readdir(this.templateDir, { withFileTypes: true });

    return entries
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".html"))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b))
      .map((fileName) => {
        if (fileName.toLowerCase() === "index.html") {
          return {};
        }

        return {
          slug: [fileName.replace(/\.html$/i, "")]
        };
      });
  }

  private async readTemplate(fileName: string): Promise<TemplatePageDto | null> {
    try {
      const source = await fs.readFile(path.join(this.templateDir, fileName), "utf8");
      return this.parseTemplate(source, fileName);
    } catch {
      return null;
    }
  }

  private parseTemplate(source: string, fileName: string): TemplatePageDto {
    const titleMatch = source.match(/<title>([\s\S]*?)<\/title>/i);
    const descriptionMatch = source.match(
      /<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']\s*\/?>/i
    );
    const bodyMatch = source.match(/<body[^>]*>([\s\S]*?)<\/body>/i);

    if (!bodyMatch) {
      throw new Error(`Template body not found in ${fileName}`);
    }

    const strippedBody = bodyMatch[1].replace(
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      ""
    );

    const rewrittenBody = this.rewriteBodyHtml(strippedBody);
    const sanitizedBody = DOMPurify.sanitize(rewrittenBody, {
      USE_PROFILES: { html: true }
    });

    return {
      fileName,
      routePath: toTemplateRoute(fileName),
      title: titleMatch?.[1].replace(/\s+/g, " ").trim() || "Creative Studio",
      description:
        descriptionMatch?.[1].replace(/\s+/g, " ").trim() ||
        "Creative Studio website template.",
      bodyHtml: sanitizedBody
    };
  }

  private rewriteBodyHtml(bodyHtml: string) {
    let output = bodyHtml;

    output = output.replace(/\u00c2\u00a9/g, "\u00a9");

    // Hard safety fix: remove legacy preloader block so it can never lock the UI.
    output = output.replace(/<!--\s*preloader\s*-->[\s\S]*?<!--\s*preloader\s*-->/gi, "");

    // Keep all static assets under /assets.
    output = output.replace(/(["'(])assets\//g, "$1/assets/");

    // Route internal .html links to Next.js routes.
    output = output.replace(
      /(href\s*=\s*["'])([^"']+?\.html)(#[^"']*)?(["'])/gi,
      (_match, prefix: string, href: string, hash = "", suffix: string) => {
        const fileName = path.posix.basename(href.replace(/^\.\//, ""));
        return `${prefix}${toTemplateRoute(fileName)}${hash}${suffix}`;
      }
    );

    // Replace php action with the Next.js API endpoint.
    output = output.replace(
      /(action\s*=\s*["'])assets\/mail\.php(["'])/gi,
      '$1/api/contact$2'
    );

    return output;
  }
}

export const templateRepository = new TemplateRepository();
