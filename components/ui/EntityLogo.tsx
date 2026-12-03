import Image from "next/image";

export default function EntityLogo({
  src,
  alt,
  size,
  preload = false,
}: {
  src: string;
  alt: string;
  size: number;
  preload?: boolean;
}) {
  const padding = Math.max(3, Math.round(size / 8));

  return (
    <span
      className="entity-logo relative box-content inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size, padding }}
    >
      <Image
        src={src}
        alt={alt}
        width={size}
        height={size}
        preload={preload}
        fetchPriority={preload ? "high" : "auto"}
        className="size-full object-contain"
      />
    </span>
  );
}
