import type {
  OrganizationJsonLdDto,
  TemplatePageViewModel,
  WebPageJsonLdDto
} from "@/features/template/types/template.types";
import { templateAssetService } from "@/core/services/template/template-asset.service";
import { templateRepository } from "@/core/services/template/template-repository.service";

export class TemplateService {
  private readonly siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  public async getPageBySlug(slug?: string[]): Promise<TemplatePageViewModel | null> {
    const page = await templateRepository.getPageBySlug(slug);
    if (!page) {
      return null;
    }

    return {
      ...page,
      imageMetaBySrc: templateAssetService.getImageMetaMapFromBody(page.bodyHtml),
      canonicalUrl: `${this.siteUrl}${page.routePath === "/" ? "" : page.routePath}`
    };
  }

  public async getAllStaticParams() {
    return templateRepository.getAllStaticParams();
  }

  public getStructuredData(page: TemplatePageViewModel): [
    OrganizationJsonLdDto,
    WebPageJsonLdDto
  ] {
    return [
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "Creative Studio",
        url: this.siteUrl,
        email: "maik@jhnuman.com",
        telephone: "+8801317558946",
        logo: `${this.siteUrl}/assets/img/logo/creativeStudioDark.png`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Dhaka",
          addressCountry: "Bangladesh"
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: page.title,
        url: page.canonicalUrl,
        description: page.description
      }
    ];
  }
}

export const templateService = new TemplateService();
