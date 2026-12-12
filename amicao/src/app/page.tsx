import { Catalog } from "@/components/catalog";
import { Contact } from "@/components/contact";
import { FeaturedCarousel } from "@/components/featured-carousel";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Highlights } from "@/components/highlights";
import { LocalBusinessJsonLd } from "@/components/json-ld";
import { LoveSection } from "@/components/love-section";
import { Marquee } from "@/components/marquee";
import { ProductDialogProvider } from "@/components/product-dialog";
import { WhatsappFloat } from "@/components/whatsapp-float";

export default function HomePage() {
  return (
    <ProductDialogProvider>
      <LocalBusinessJsonLd />
      <Header />
      <main id="conteudo">
        <Hero />
        <Marquee />
        <Highlights />
        <FeaturedCarousel />
        <Catalog />
        <LoveSection />
        <Contact />
      </main>
      <Footer />
      <WhatsappFloat />
    </ProductDialogProvider>
  );
}
