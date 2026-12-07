export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-obsidian">
      <div className="absolute -left-[15vw] -top-[20vh] h-[70vh] w-[70vh] rounded-full bg-violet/35 blur-[120px] will-change-transform animate-float-a" />
      <div className="absolute -right-[10vw] top-[25vh] h-[65vh] w-[65vh] rounded-full bg-cyan/25 blur-[130px] will-change-transform animate-float-b" />
      <div className="absolute bottom-[-25vh] left-[25vw] h-[75vh] w-[75vh] rounded-full bg-deep/30 blur-[140px] will-change-transform animate-float-c" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at 50% 0%, black 20%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 0%, black 20%, transparent 70%)",
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#05050A_100%)]" />
    </div>
  );
}
