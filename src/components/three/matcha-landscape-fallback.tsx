import Image from "next/image";

export function MatchaLandscapeFallback({ ariaLabel }: { ariaLabel: string }) {
  return (
    <div className="relative h-full w-full">
      <Image
        src="/scenes/matcha-valley.webp"
        alt={ariaLabel}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
    </div>
  );
}
