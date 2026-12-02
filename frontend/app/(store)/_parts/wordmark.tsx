/* eslint-disable @next/next/no-img-element */
type Tone = "ink" | "bone" | "champagne" | "gold";

export function Wordmark({ tone = "ink", height = 18 }: { tone?: Tone; height?: number }) {
  return <img src={`/brand/wordmark-${tone}.svg`} alt="Aironé" style={{ height, width: "auto", maxWidth: "100%", objectFit: "contain" }} />;
}
