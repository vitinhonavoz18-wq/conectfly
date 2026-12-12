import clsx from "clsx";
import type { ProductImage as Img } from "@/data/products";

type Props = {
  image: Img;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

/** Foto quadrada do produto: o navegador baixa 600px ou 1200px conforme a tela. */
export function ProductImage({ image, className, sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 90vw", priority }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${image.base}-600.webp`}
      srcSet={`${image.base}-600.webp 600w, ${image.base}-1200.webp 1200w`}
      sizes={sizes}
      alt={image.alt}
      width={600}
      height={600}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      draggable={false}
      className={clsx("h-full w-full object-contain", className)}
    />
  );
}
