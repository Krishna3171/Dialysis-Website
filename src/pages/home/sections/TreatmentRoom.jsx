/** Illustration of a dialysis chair beside its machine. Swap it for a real photo when there is one. */
export default function TreatmentRoom({ className }) {
  return (
    <svg className={className} viewBox="0 0 560 480" role="img" aria-label="A dialysis chair beside its machine, near a sunny window">
      <rect width="560" height="480" fill="var(--mist)" />
      <rect y="392" width="560" height="88" fill="var(--lilac)" />

      <g>
        <rect x="56" y="52" width="212" height="172" rx="6" fill="var(--white)" />
        <rect x="68" y="64" width="188" height="148" fill="#dccdf3" />
        <circle cx="206" cy="112" r="24" fill="var(--marigold)" />
        <path d="M68 180c34-34 66-30 96-8 30-22 62-20 92 2v38H68z" fill="#8f73b5" />
        <path d="M162 64v148" stroke="var(--white)" strokeWidth="8" />
      </g>

      <g>
        <rect x="414" y="112" width="8" height="78" fill="var(--aubergine)" />
        <path d="M392 114h52" stroke="var(--aubergine)" strokeWidth="8" strokeLinecap="round" />
        <rect x="384" y="122" width="24" height="42" rx="6" fill="var(--white)" />
        <rect x="384" y="142" width="24" height="22" rx="6" fill="var(--lilac)" />
        <rect x="376" y="184" width="124" height="212" rx="10" fill="var(--aubergine)" />
        <rect x="392" y="200" width="92" height="58" rx="4" fill="var(--white)" />
        <path d="M400 232h18l8-16 12 28 8-12h30" fill="none" stroke="#7a4fc0" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="412" cy="292" r="16" fill="none" stroke="var(--marigold)" strokeWidth="6" />
        <circle cx="462" cy="292" r="16" fill="none" stroke="var(--lilac)" strokeWidth="6" />
        <rect x="396" y="396" width="20" height="16" rx="6" fill="var(--aubergine)" />
        <rect x="460" y="396" width="20" height="16" rx="6" fill="var(--aubergine)" />
      </g>

      <g>
        <path d="M150 366v44M290 366v44" stroke="var(--aubergine)" strokeWidth="12" strokeLinecap="round" />
        <path d="M82 196c-8-24 38-40 50-14l46 122h-58z" fill="#d98f0c" />
        <rect x="112" y="296" width="212" height="74" rx="18" fill="var(--marigold)" />
        <path d="M306 330l46 62" stroke="var(--marigold)" strokeWidth="34" strokeLinecap="round" />
        <rect x="152" y="258" width="142" height="26" rx="13" fill="var(--aubergine)" />
        <path d="M270 284v24" stroke="var(--aubergine)" strokeWidth="12" />
        <rect x="88" y="184" width="44" height="26" rx="10" fill="var(--white)" transform="rotate(-20 110 197)" />
      </g>

      <g fill="none" strokeWidth="5" strokeLinecap="round">
        <path d="M264 258c10-60 96-34 104 6s18 28 28 28" stroke="#a56a00" />
        <path d="M280 258c14-34 66-20 76 20s60 74 106 30" stroke="#7a4fc0" />
      </g>
    </svg>
  )
}
