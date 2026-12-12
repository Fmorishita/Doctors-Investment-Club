import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { ReactNode } from "react";

// Busca la imagen en /public/img. Si existe, la muestra optimizada (WebP/AVIF
// automáticos en Vercel); si no, muestra el diseño de respaldo.
// Para activar una foto basta con subirla a public/img con su nombre exacto.
export function hasImage(name: string) {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", "img", name));
  } catch {
    return false;
  }
}

type Props = {
  name: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  position?: string;
  fallback: ReactNode;
};

export function Foto({ name, alt, sizes = "100vw", priority, className, position = "center", fallback }: Props) {
  if (!hasImage(name)) return <>{fallback}</>;
  return (
    <Image
      src={`/img/${name}`}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      style={{ objectFit: "cover", objectPosition: position }}
    />
  );
}
