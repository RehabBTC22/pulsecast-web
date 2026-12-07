export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-obsidian">
      <div className="absolute -left-[18vw] -top-[22vh] h-[75vh] w-[75vh] rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.45),transparent_65%)] blur-[90px] will-change-transform animate-float-a" />
      <div className="absolute -right-[12vw] top-[18vh] h-[70vh] w-[70vh] rounded-full bg-[radial-gradient(circle,rgba(0,242,254,0.28),transparent_65%)] blur-[100px] will-change-transform animate-float-b" />
      <div className="absolute bottom-[-28vh] left-[22vw] h-[80vh] w-[80vh] rounded-full bg-[radial-gradient(circle,rgba(79,70,229,0.4),transparent_65%)] blur-[110px] will-change-transform animate-float-c" />
      <div className="absolute left-[40vw] top-[45vh] h-[40vh] w-[40vh] rounded-full bg-[radial-gradient(circle,rgba(0,242,254,0.14),transparent_70%)] blur-[80px] mix-blend-screen animate-float-b" />
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at 50% 0%, black 20%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 0%, black 20%, transparent 70%)",
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#030307_100%)]" />
    </div>
  );
}
