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
  const hasObjectFit =
    typeof className === "string" &&
    /\bobject-(contain|cover|fill|none|scale-down)\b/.test(className);
  const imageClassName = cn(!hasObjectFit && "object-cover", className);

  if (fill) {
    return (
      <Image
        src={resolved}
        alt={alt}
        fill
        className={imageClassName}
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
      className={imageClassName}
      sizes={sizes}
      priority={priority}
    />
  );
}
