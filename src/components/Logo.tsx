import Image from "next/image";

/**
 * Brand mark — the 3D glass orb (public/token-image.png), rounded with a
 * subtle refractive rim + cyan/violet glow so it sits naturally on glass UI.
 */
export function LogoMark({
  className = "h-9 w-9",
  rounded = "rounded-xl",
  glow = true,
  priority = false,
  sizes = "40px",
}: {
  className?: string;
  rounded?: string;
  glow?: boolean;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden ${rounded} ${className} ring-1 ring-white/10 ${
        glow ? "shadow-[0_0_18px_-4px_rgba(0,242,254,0.55),0_0_30px_-10px_rgba(124,58,237,0.7)]" : ""
      }`}
    >
      <Image src="/token-image.png" alt="PULSECAST AI" fill sizes={sizes} priority={priority} className="object-cover" />
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-b from-white/15 via-transparent to-transparent" />
    </span>
  );
}
