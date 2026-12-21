/** Cores das seções (mesmas do tailwind.config). */
export const COR = {
  creme: "#FDF6EC",
  creme200: "#F6EADB",
  vinho: "#6B1F2E",
  vinhoEscuro: "#4A1420",
  verde: "#2E3D30",
} as const;

type Cor = (typeof COR)[keyof typeof COR];

const ONDAS = [
  "M0 56C160 92 300 104 480 76S820 6 1000 22s320 74 440 58V120H0Z",
  "M0 84C220 40 380 22 600 46s400 66 600 52c110-8 190-34 240-46V120H0Z",
  "M0 40c140 26 260 62 430 58s300-70 470-66 330 64 540 44V120H0Z",
];

/**
 * Passagem entre duas seções sem corte seco:
 * - "onda": a cor de baixo sobe numa onda sobre a cor de cima;
 * - "degrade": faixa de ~120px misturando as duas cores.
 */
export function Transicao({
  de,
  para,
  tipo = "onda",
  variacao = 0,
  espelhar = false,
}: {
  de: Cor;
  para: Cor;
  tipo?: "onda" | "degrade";
  variacao?: 0 | 1 | 2;
  espelhar?: boolean;
}) {
  if (tipo === "degrade") {
    return <div aria-hidden="true" className="h-[120px]" style={{ background: `linear-gradient(${de}, ${para})` }} />;
  }
  return (
    <div aria-hidden="true" className="relative -my-px h-[72px] sm:h-[100px] lg:h-[120px]" style={{ background: de }}>
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        style={espelhar ? { transform: "scaleX(-1)" } : undefined}
      >
        <path fill={para} d={ONDAS[variacao]} />
      </svg>
    </div>
  );
}
