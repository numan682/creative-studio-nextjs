import type {
  OrganizationJsonLdDto,
  WebPageJsonLdDto
} from "@/features/template/types/template.types";
import { JsonLdScript } from "@/shared/ui/json-ld-script";

type TemplateStructuredDataProps = {
  schemas: [OrganizationJsonLdDto, WebPageJsonLdDto];
};

export function TemplateStructuredData({ schemas }: TemplateStructuredDataProps) {
  return (
    <>
      {schemas.map((schema, index) => (
        <JsonLdScript key={index} data={schema} />
      ))}
    </>
  );
}
