import type { TemplatePageDto } from "@/features/template/types/template.types";
import templatePagesData from "@/features/template/data/template-pages.data.json";
import { toTemplateFileName } from "@/shared/utils/routes";

type StaticParam = { slug?: string[] };

const templatePages = (templatePagesData as TemplatePageDto[])
  .slice()
  .sort((a, b) => a.fileName.localeCompare(b.fileName));

export class TemplateRepository {
  private readonly pageByFileName = new Map<string, TemplatePageDto>(
    templatePages.map((page) => [page.fileName.toLowerCase(), page])
  );

  private readonly staticParams: StaticParam[] = templatePages.map((page) => {
    if (page.routePath === "/") {
      return {};
    }

    return {
      slug: [page.routePath.replace(/^\//, "")]
    };
  });

  public async getPageBySlug(slug?: string[]): Promise<TemplatePageDto | null> {
    const fileName = toTemplateFileName(slug);
    if (!fileName) {
      return null;
    }

    const page = this.pageByFileName.get(fileName.toLowerCase());
    return page ? { ...page } : null;
  }

  public async getAllStaticParams(): Promise<StaticParam[]> {
    return this.staticParams;
  }
}

export const templateRepository = new TemplateRepository();
