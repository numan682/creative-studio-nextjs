import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import DOMPurify from "isomorphic-dompurify";

const SITE_CONFIG = {
  brandName: "Creative Studio",
  contact: {
    email: "mail@jhnuman.com",
    phone: "+8801317558946",
    city: "Dhaka",
    country: "Bangladesh",
    addressLine: "Dhaka, Bangladesh",
    mapsUrl: "https://www.google.com/maps/place/Dhaka,+Bangladesh/"
  }
};

const HASH_LINK_ROUTE_MAP = {
  home: "/",
  "about us": "/about",
  about: "/about",
  services: "/services",
  "service details": "/services-details",
  "our service": "/services",
  team: "/team",
  "meet the team": "/team",
  "team details": "/team-details",
  blog: "/blog",
  "blog details": "/blog-details",
  "recent news": "/blog",
  portfolio: "/portfolio",
  "portfolio details": "/portfolio-details",
  "our gallery": "/portfolio",
  "case studies": "/portfolio",
  pricing: "/pricing",
  faq: "/faq",
  "our faq": "/faq",
  contact: "/contact",
  "contact us": "/contact",
  shop: "/shop",
  "our shop": "/shop",
  "shop details": "/shop-details",
  "shopping cart": "/cart",
  checkout: "/checkout",
  creative: "/blog"
};

const CREDIT_HTML =
  'Designed and developed by <a href="https://jhnuman.com" target="_blank" rel="noopener noreferrer">jhnuman.com</a>';

const toTemplateRoute = (fileName) => {
  const base = fileName.replace(/\.html$/i, "");
  return base.toLowerCase() === "index" ? "/" : `/${base}`;
};

const toHumanPageName = (fileName) => {
  const base = fileName.replace(/\.html$/i, "");
  if (base.toLowerCase() === "index") {
    return "Home";
  }

  const homeVariant = base.match(/^index-(\d+)$/i);
  if (homeVariant) {
    return `Home ${homeVariant[1]}`;
  }

  return base
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
};

const getSeoTitle = (fileName, rawTitle) => {
  if (rawTitle && !/creative agency html template/i.test(rawTitle)) {
    return rawTitle;
  }

  const pageName = toHumanPageName(fileName);
  return pageName;
};

const getSeoDescription = (fileName, rawDescription) => {
  if (rawDescription && rawDescription.length > 20) {
    return rawDescription;
  }

  const pageName = toHumanPageName(fileName);
  return `${pageName} page of ${SITE_CONFIG.brandName}, a ${SITE_CONFIG.contact.city}, ${SITE_CONFIG.contact.country} based creative studio.`;
};

const toRouteFromHtmlHref = (href) => {
  const hrefParts = href.match(/^(.*?\.html)([?#][\s\S]*)?$/i);
  if (!hrefParts) {
    return null;
  }

  const htmlPath = hrefParts[1];
  const suffix = hrefParts[2] || "";
  const fileName = path.posix.basename(htmlPath.replace(/^\.\/+/, "").replace(/^\/+/, ""));

  if (!fileName.toLowerCase().endsWith(".html")) {
    return null;
  }

  return `${toTemplateRoute(fileName)}${suffix}`;
};

const rewriteBodyHtml = (bodyHtml) => {
  let output = bodyHtml;

  output = output.replace(/\u00c2\u00a9/g, "\u00a9");
  output = output.replace(/<!--\s*preloader\s*-->[\s\S]*?<!--\s*preloader\s*-->/gi, "");
  output = output.replace(/(["'(])assets\//g, "$1/assets/");

  output = output.replace(/maik@jhnuman\.com/gi, SITE_CONFIG.contact.email);
  output = output.replace(
    /1905\s+Oakridge\s+Farm\s+Lane[\s\S]*?Waukesha,\s*WI\s*53188/gi,
    SITE_CONFIG.contact.addressLine
  );
  output = output.replace(
    /3005\s+Meadowview\s+Drive[\s\S]*?Gordons,\s*VA\s*22942/gi,
    SITE_CONFIG.contact.addressLine
  );
  output = output.replace(
    /3587\s+Limer\s+Street\s+Dalton[\s\S]*?Palmar\s*30720/gi,
    SITE_CONFIG.contact.addressLine
  );
  output = output.replace(/\bCalifornia\b/gi, SITE_CONFIG.contact.city);
  output = output.replace(/\bLos\s+Angels\b/gi, SITE_CONFIG.contact.country);
  output = output.replace(
    /href\s*=\s*["']https:\/\/www\.google\.com\/maps\/["']/gi,
    `href="${SITE_CONFIG.contact.mapsUrl}"`
  );
  output = output.replace(
    /Creative\s+Studio\s+by\s*<a[^>]*>\s*(?:ThemePure|Hr\s*Design)\s*<\/a>/gi,
    CREDIT_HTML
  );
  output = output.replace(
    /Copyright\s*(?:Ã‚Â©|Â©|©)?\s*\d{4}\s*\|\s*Alright\s+reserved\s+by\s*<a[^>]*>\s*(?:ThemePure|Hr\s*Design)\s*<\/a>/gi,
    CREDIT_HTML
  );
  output = output.replace(/ThemePure/gi, "jhnuman.com");
  output = output.replace(/Hr\s*Design/gi, "jhnuman.com");

  output = output.replace(
    /(href\s*=\s*["'])([^"']+?\.html(?:[?#][^"']*)?)(["'])/gi,
    (match, prefix, href, suffix) => {
      const route = toRouteFromHtmlHref(href);
      if (!route) {
        return match;
      }
      return `${prefix}${route}${suffix}`;
    }
  );

  output = output.replace(
    /<a([^>]*?)href\s*=\s*["']#["']([^>]*)>([\s\S]*?)<\/a>/gi,
    (match, beforeAttrs, afterAttrs, labelHtml) => {
      const label = labelHtml
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();

      if (label.includes("@")) {
        return `<a${beforeAttrs}href="mailto:${SITE_CONFIG.contact.email}"${afterAttrs}>${SITE_CONFIG.contact.email}</a>`;
      }

      if (/^\+?\d[\d\s-]{6,}$/.test(label)) {
        return `<a${beforeAttrs}href="tel:${SITE_CONFIG.contact.phone}"${afterAttrs}>${SITE_CONFIG.contact.phone}</a>`;
      }

      if (/(dhaka|bangladesh)/i.test(label)) {
        return `<a${beforeAttrs}href="${SITE_CONFIG.contact.mapsUrl}" target="_blank"${afterAttrs}>${SITE_CONFIG.contact.addressLine}</a>`;
      }

      const mappedRoute = HASH_LINK_ROUTE_MAP[label];
      if (!mappedRoute) {
        return match;
      }

      return `<a${beforeAttrs}href="${mappedRoute}"${afterAttrs}>${labelHtml}</a>`;
    }
  );

  output = output.replace(
    /(action\s*=\s*["'])(?:\/)?assets\/mail\.php(["'])/gi,
    '$1/api/contact$2'
  );
  output = output.replace(
    /<input\s+name=["']name["']\s+type=["']text["']\s+placeholder=["']Full Name\*["']\s*>/gi,
    '<input name="full_name" type="text" placeholder="Full Name*">'
  );
  output = output.replace(
    /<input\s+type=["']text["']\s+placeholder=["']Full Name\*["']\s*>/gi,
    '<input name="full_name" type="text" placeholder="Full Name*">'
  );
  output = output.replace(
    /<input\s+name=["']subject["']\s+type=["']email["']\s+placeholder=["']subject \*["']\s*>/gi,
    '<input name="subject" type="text" placeholder="subject *">'
  );

  return output;
};

const parseTemplate = (source, fileName) => {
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

  const rewrittenBody = rewriteBodyHtml(strippedBody);
  const sanitizedBody = DOMPurify.sanitize(rewrittenBody, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ["name"]
  });

  const rawTitle = titleMatch?.[1].replace(/\s+/g, " ").trim() || "";
  const rawDescription = descriptionMatch?.[1].replace(/\s+/g, " ").trim() || "";

  return {
    fileName,
    routePath: toTemplateRoute(fileName),
    title: getSeoTitle(fileName, rawTitle),
    description: getSeoDescription(fileName, rawDescription),
    bodyHtml: sanitizedBody
  };
};

const run = async () => {
  const scriptPath = fileURLToPath(import.meta.url);
  const rootDir = path.resolve(path.dirname(scriptPath), "..");
  const templateDirCandidates = [
    path.join(rootDir, "template-pages"),
    path.resolve(rootDir, "..", "html")
  ];
  let templateDir = null;
  for (const candidate of templateDirCandidates) {
    try {
      const stat = await fs.stat(candidate);
      if (stat.isDirectory()) {
        templateDir = candidate;
        break;
      }
    } catch {
      // no-op
    }
  }

  if (!templateDir) {
    throw new Error(
      `No template source directory found. Checked: ${templateDirCandidates.join(", ")}`
    );
  }

  const outputDir = path.join(rootDir, "src", "features", "template", "data");
  const outputFile = path.join(outputDir, "template-pages.data.json");

  const entries = await fs.readdir(templateDir, { withFileTypes: true });
  const fileNames = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".html"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  const pages = [];
  for (const fileName of fileNames) {
    const source = await fs.readFile(path.join(templateDir, fileName), "utf8");
    pages.push(parseTemplate(source, fileName));
  }

  await fs.mkdir(outputDir, { recursive: true });
  await fs.writeFile(outputFile, JSON.stringify(pages, null, 2), "utf8");
  console.info(`Generated ${pages.length} pages from ${templateDir} to ${outputFile}`);
};

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
