export interface TemplateImageMetaDto {
  width: number;
  height: number;
}

export interface TemplatePageDto {
  fileName: string;
  routePath: string;
  title: string;
  description: string;
  bodyHtml: string;
}

export interface TemplatePageViewModel extends TemplatePageDto {
  imageMetaBySrc: Record<string, TemplateImageMetaDto>;
  canonicalUrl: string;
}

export interface OrganizationJsonLdDto {
  "@context": "https://schema.org";
  "@type": "Organization";
  name: string;
  url: string;
  email: string;
  telephone: string;
  address: {
    "@type": "PostalAddress";
    addressLocality: string;
    addressCountry: string;
  };
  logo: string;
}

export interface WebPageJsonLdDto {
  "@context": "https://schema.org";
  "@type": "WebPage";
  name: string;
  url: string;
  description: string;
}
