import { siteConfig } from "@/core/config/site.config";
import type {
  OrganizationJsonLdDto,
  TemplatePageViewModel,
  WebPageJsonLdDto
} from "@/features/template/types/template.types";
import { templateAssetService } from "@/core/services/template/template-asset.service";
import { templateRepository } from "@/core/services/template/template-repository.service";

export class TemplateService {
  private readonly siteUrl = siteConfig.siteUrl;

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
        name: siteConfig.brandName,
        url: this.siteUrl,
        email: siteConfig.contact.email,
        telephone: siteConfig.contact.phone,
        logo: `${this.siteUrl}/assets/img/logo/creativeStudioDark.png`,
        address: {
          "@type": "PostalAddress",
          addressLocality: siteConfig.contact.city,
          addressCountry: siteConfig.contact.country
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
