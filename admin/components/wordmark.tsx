/* eslint-disable @next/next/no-img-element */

/**
 * The Aironé wordmark. Both files are rendered and globals.css shows the one that
 * reads on the current ground: ink on light, champagne on dark (looks A and C).
 */
export function Wordmark({ height }: { height: number }) {
  return (
    <span className="logo inline-flex">
      <img src="/wordmark-ink.svg" alt="Aironé" className="on-light w-auto" style={{ height }} />
      <img src="/wordmark-champagne.svg" alt="Aironé" className="on-dark w-auto" style={{ height }} />
    </span>
  );
}
