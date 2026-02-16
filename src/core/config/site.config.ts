const getSiteUrl = () => {
  const candidate = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  try {
    const parsed = new URL(candidate);
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return "http://localhost:3000";
  }
};

export const siteConfig = {
  brandName: "Creative Studio",
  siteUrl: getSiteUrl(),
  contact: {
    email: "mail@jhnuman.com",
    phone: "+8801317558946",
    city: "Dhaka",
    country: "Bangladesh",
    addressLine: "Dhaka, Bangladesh",
    mapsUrl: "https://www.google.com/maps/place/Dhaka,+Bangladesh/"
  },
  seo: {
    defaultDescription:
      "Creative Studio is a Dhaka, Bangladesh based creative agency website rebuilt in Next.js for fast performance and SEO.",
    locale: "en_BD"
  }
} as const;
