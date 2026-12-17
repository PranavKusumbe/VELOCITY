import Image from "next/image";
export default function Photo({
  id,
  alt = "",
  fit = false,
  priority = false,
  sizes = "100vw",
}: {
  id: string;
  alt?: string;
  fit?: boolean;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <Image
      fill
      src={"/images/" + id + ".webp"}
      alt={alt}
      sizes={sizes}
      quality={priority ? 95 : 90}
      priority={priority}
      style={{ objectFit: fit ? "contain" : "cover" }}
    />
  );
}
