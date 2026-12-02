/** CSS stand-in for product photography: a refill bottle tinted by scent tone. */
export function Vessel({
  tone,
  height = 220,
  dark = false,
  label = true,
}: {
  tone: string;
  height?: number;
  dark?: boolean;
  /** Hide the label where the bottle is too small to carry it (bag thumbnails). */
  label?: boolean;
}) {
  const width = Math.round(height * 0.46);
  const full = `linear-gradient(105deg, ${tone}f0 0%, ${tone}b0 45%, ${tone}e6 70%, ${tone} 100%)`;
  return (
    <div aria-hidden style={{ display: "flex", flexDirection: "column", alignItems: "center", height }}>
      <div
        style={{
          width: width * 0.34,
          height: height * 0.12,
          background: dark ? "linear-gradient(180deg,#e8d2a4,#8a6a3a)" : "linear-gradient(180deg,#2a241c,#0c0a07)",
        }}
      />
      <div style={{ width: width * 0.22, height: height * 0.05, background: `${tone}cc` }} />
      <div
        style={{
          width,
          flex: 1,
          borderRadius: `${width * 0.18}px ${width * 0.18}px 4px 4px`,
          background: full,
          boxShadow: `inset 8px 0 18px #ffffff40, inset -10px 0 22px #00000026, 0 30px 50px -24px ${tone}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {label && (
          <div
            style={{
              width: width * 0.62,
              padding: "10px 0",
              background: "#fafafae6",
              textAlign: "center",
              fontFamily: "var(--font-display)",
              fontSize: Math.max(9, height * 0.05),
              letterSpacing: "0.28em",
              color: "#14110d",
            }}
          >
            AIRONÉ
          </div>
        )}
      </div>
    </div>
  );
}

/** A reed / ultrasonic diffuser silhouette. */
export function Diffuser({ height = 300 }: { height?: number }) {
  const w = height * 0.5;
  return (
    <div aria-hidden style={{ position: "relative", width: w, height }}>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: height * 0.62,
          borderRadius: `${w / 2}px ${w / 2}px 6px 6px`,
          background: "linear-gradient(110deg,#1a1510 0%,#3a3026 40%,#0c0a07 100%)",
          boxShadow: "inset 6px 0 20px #e8d2a426, 0 40px 60px -30px #0c0a07",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: height * 0.62 - 2,
          left: "38%",
          width: "24%",
          height: height * 0.06,
          background: "linear-gradient(180deg,#e8d2a4,#b8935a)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: height * 0.3,
          left: "20%",
          right: "20%",
          height: 1,
          background: "linear-gradient(90deg,transparent,#b8935a,transparent)",
        }}
      />
    </div>
  );
}
