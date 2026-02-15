export const toTemplateRoute = (fileName: string) => {
  const base = fileName.replace(/\.html$/i, "");
  return base.toLowerCase() === "index" ? "/" : `/${base}`;
};

export const toTemplateFileName = (slug?: string[]) => {
  if (!slug || slug.length === 0) {
    return "index.html";
  }

  if (slug.length !== 1) {
    return null;
  }

  return `${slug[0]}.html`;
};

export const normalizeAssetPath = (rawPath: string) => {
  if (!rawPath) {
    return rawPath;
  }

  if (rawPath.startsWith("http://") || rawPath.startsWith("https://")) {
    return rawPath;
  }

  if (rawPath.startsWith("/")) {
    return rawPath;
  }

  return `/${rawPath.replace(/^\.\//, "")}`;
};
