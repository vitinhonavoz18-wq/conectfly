/**
 * Ilustrações vetoriais da marca. Servem para espaços onde ainda NÃO há foto real
 * (ex.: rações). Não representam nenhum produto ou marca específica.
 */

type Props = { className?: string };

export function FoodBowlIllustration({ className }: Props) {
  return (
    <svg viewBox="0 0 320 240" className={className} role="img" aria-label="Ilustração de uma tigela cheia de ração">
      <defs>
        <linearGradient id="bowl" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#4d74f0" />
          <stop offset="1" stopColor="#10298a" />
        </linearGradient>
        <linearGradient id="rim" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffb066" />
          <stop offset="1" stopColor="#f25a0d" />
        </linearGradient>
        <radialGradient id="kib" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#e0a060" />
          <stop offset="1" stopColor="#9a5a22" />
        </radialGradient>
      </defs>
      <ellipse cx="160" cy="212" rx="118" ry="14" fill="#0d1f5c" opacity="0.12" />
      {/* ração */}
      <g fill="url(#kib)">
        {[
          [92, 104], [114, 92], [138, 86], [162, 82], [186, 86], [210, 92], [230, 104],
          [104, 116], [128, 106], [152, 100], [176, 100], [200, 106], [222, 116],
          [120, 120], [146, 116], [172, 114], [196, 120], [160, 96], [136, 98], [186, 96],
        ].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="13" ry="10" transform={`rotate(${(i * 37) % 60 - 30} ${x} ${y})`} />
        ))}
      </g>
      {/* tigela */}
      <path d="M50 122 h220 l-26 74 a18 18 0 0 1 -17 12 H93 a18 18 0 0 1 -17 -12 Z" fill="url(#bowl)" />
      <rect x="40" y="112" width="240" height="22" rx="11" fill="url(#rim)" />
      <path d="M70 150 h180" stroke="#fff" strokeOpacity="0.18" strokeWidth="6" strokeLinecap="round" />
      {/* osso */}
      <g transform="translate(160 172)" fill="#fff7ec">
        <rect x="-26" y="-6" width="52" height="12" rx="6" />
        <circle cx="-26" cy="-7" r="8" />
        <circle cx="-26" cy="7" r="8" />
        <circle cx="26" cy="-7" r="8" />
        <circle cx="26" cy="7" r="8" />
      </g>
    </svg>
  );
}

export function FoodBagIllustration({ className, label }: Props & { label: string }) {
  return (
    <svg viewBox="0 0 240 240" className={className} role="img" aria-label={`Ilustração: ${label} — foto em breve`}>
      <defs>
        <linearGradient id="bag" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#ffe8d0" />
          <stop offset="1" stopColor="#ffcf9f" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="214" rx="70" ry="9" fill="#0d1f5c" opacity="0.1" />
      <path d="M62 44 q58 -14 116 0 l10 158 a8 8 0 0 1 -8 9 H60 a8 8 0 0 1 -8 -9 Z" fill="url(#bag)" stroke="#ff9433" strokeWidth="3" />
      <path d="M62 44 q58 -14 116 0 v14 q-58 -12 -116 0 Z" fill="#ff7a0f" />
      <circle cx="120" cy="118" r="34" fill="#fff" opacity="0.85" />
      <g transform="translate(120 118) scale(0.62)" fill="#1a45dc">
        <ellipse cx="0" cy="14" rx="22" ry="18" />
        <ellipse cx="-29" cy="-9" rx="9" ry="11" />
        <ellipse cx="-12" cy="-27" rx="9" ry="12" />
        <ellipse cx="12" cy="-27" rx="9" ry="12" />
        <ellipse cx="29" cy="-9" rx="9" ry="11" />
      </g>
      <rect x="78" y="168" width="84" height="10" rx="5" fill="#1a45dc" opacity="0.25" />
      <rect x="92" y="184" width="56" height="8" rx="4" fill="#1a45dc" opacity="0.18" />
    </svg>
  );
}
