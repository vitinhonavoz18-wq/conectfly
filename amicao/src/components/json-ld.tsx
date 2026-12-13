import { siteConfig } from "@/config/site";

/** Dados estruturados para o Google entender que é um pet shop local em Salvador. */
export function LocalBusinessJsonLd() {
  const a = siteConfig.address;
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "PetStore",
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.siteUrl,
    image: `${siteConfig.siteUrl}/images/brand/logo-transparent-800.webp`,
    logo: `${siteConfig.siteUrl}/images/brand/icone-512.png`,
    telephone: `+${siteConfig.whatsappNumber}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: a.line1,
      addressLocality: a.city,
      addressRegion: a.state,
      postalCode: a.postalCode,
      addressCountry: a.country,
    },
    areaServed: { "@type": "City", name: "Salvador" },
    sameAs: siteConfig.instagram ? [`https://www.instagram.com/${siteConfig.instagram}/`] : undefined,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
