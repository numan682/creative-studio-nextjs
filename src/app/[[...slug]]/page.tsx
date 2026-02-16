import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@/core/config/site.config";
import { templateService } from "@/core/services/template/template.service";
import { TemplatePageRenderer } from "@/features/template/components/template-page-renderer";
import { TemplateStructuredData } from "@/features/template/components/template-structured-data";

type PageProps = {
  params?: Promise<{ slug?: string[] }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  return templateService.getAllStaticParams();
}

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const resolvedParams = params ? await params : {};
  const page = await templateService.getPageBySlug(resolvedParams.slug);

  if (!page) {
    return {
      title: "Not Found"
    };
  }

  return {
    title: page.title,
    description: page.description,
    alternates: {
      canonical: page.canonicalUrl
    },
    openGraph: {
      title: `${page.title} | ${siteConfig.brandName}`,
      description: page.description,
      url: page.canonicalUrl,
      type: "website"
    }
  };
}

export default async function TemplatePage({ params }: PageProps) {
  const resolvedParams = params ? await params : {};
  const page = await templateService.getPageBySlug(resolvedParams.slug);

  if (!page) {
    notFound();
  }

  const schemas = templateService.getStructuredData(page);

  return (
    <TemplatePageRenderer page={page}>
      <TemplateStructuredData schemas={schemas} />
    </TemplatePageRenderer>
  );
}
