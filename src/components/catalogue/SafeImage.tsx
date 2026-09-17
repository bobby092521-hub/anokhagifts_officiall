import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = {
  src?: string | null;
  alt: string;
  fallbackSrc?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export function SafeImage({
  src,
  alt,
  fallbackSrc = "/placeholders/product-1.svg",
  fill,
  width,
  height,
  className,
  sizes,
  priority,
}: Props) {
  const resolved = src && src.trim().length > 0 ? src : fallbackSrc;
  if (fill) {
    return (
      <Image
        src={resolved}
        alt={alt}
        fill
        className={cn("object-cover", className)}
        sizes={sizes}
        priority={priority}
      />
    );
  }
  return (
    <Image
      src={resolved}
      alt={alt}
      width={width ?? 800}
      height={height ?? 1000}
      className={className}
      sizes={sizes}
      priority={priority}
    />
  );
}
