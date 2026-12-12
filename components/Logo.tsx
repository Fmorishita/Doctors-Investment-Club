// Sello provisional: pulso (electrocardiograma) que termina en edificios.
// Se reemplaza solo cuando exista public/img/logo-oscuro.png (ver Header).
export function LogoMark({ className = "brand__mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="19" stroke="#B8975A" strokeWidth="1.2" />
      <path
        d="M6 23h6l2-6 3 11 3-15 2 10h3v-4h3v-5h3v9h3"
        stroke="#D6BE8E"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Ecg({ className = "ecg" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 600 110" role="img" aria-label="Línea de pulso que termina en la silueta de edificios">
      <path
        d="M0 80 H140 L152 80 L162 42 L174 104 L186 16 L198 96 L208 80 H270 L280 80 L288 58 L296 98 L304 80 H360 V58 H382 V36 H404 V58 H416 V24 H442 V58 H458 V46 H480 V80 H588"
        pathLength={1}
        fill="none"
        stroke="#B8975A"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="594" cy="80" r="4" fill="#D6BE8E" />
    </svg>
  );
}
