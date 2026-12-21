/** Fallback da borda orgânica: onda SVG estática (sem JS). */
export function BordaEstatica({ cor = "#2E3D30" }: { cor?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 h-[90px] w-full sm:h-[140px]"
      style={{ bottom: "calc(100% - 1px)" }}
    >
      <path fill={cor} d="M0 92c96-38 188-62 300-40s170 78 300 74 190-92 330-98 210 64 330 70 120-26 180-40V160H0Z" />
    </svg>
  );
}
