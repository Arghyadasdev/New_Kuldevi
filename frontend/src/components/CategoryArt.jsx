import { slugify } from '@/lib/categories'

// Flat drawings, lit from the top left. Used for category tiles and for
// products that have no photo.
const ART = {
  'pens': (
    <g transform="rotate(38 100 80)">
      <rect x="58" y="-10" width="22" height="118" rx="5" fill="#ffc42e" />
      <rect x="71" y="-10" width="9" height="118" fill="#f0a400" />
      <path d="M58 108h22l-8 26h-6z" fill="#fff" />
      <path d="M66 134h6l-3 11z" fill="#23161a" />
      <rect x="80" y="-4" width="5" height="46" rx="2.5" fill="#fff" />
      <rect x="104" y="6" width="22" height="118" rx="5" fill="#fff" stroke="#d8ced1" />
      <rect x="117" y="6" width="9" height="118" fill="#cfdcf5" />
      <rect x="104" y="6" width="22" height="42" rx="5" fill="#c8202f" />
      <path d="M104 124h22l-8 26h-6z" fill="#c8202f" />
      <path d="M112 150h6l-3 11z" fill="#23161a" />
      <rect x="126" y="12" width="5" height="46" rx="2.5" fill="#8f1320" />
    </g>
  ),
  'notebooks': (
    <>
      <g transform="rotate(10 120 90)">
        <rect x="82" y="30" width="86" height="112" rx="5" fill="#8f1320" />
        <rect x="80" y="26" width="86" height="112" rx="5" fill="#ffc42e" />
      </g>
      <g transform="rotate(-7 90 90)">
        <rect x="46" y="32" width="90" height="116" rx="5" fill="#8f1320" />
        <rect x="42" y="26" width="90" height="116" rx="5" fill="#fff" stroke="#d8ced1" />
        <path d="M42 31a5 5 0 0 1 5-5h12v116H47a5 5 0 0 1-5-5z" fill="#23161a" />
        <rect x="72" y="46" width="46" height="28" rx="2" fill="#bfe0f7" />
        <path d="M78 55h34M78 64h24" stroke="#23161a" strokeWidth="3" strokeLinecap="round" />
      </g>
    </>
  ),
  'art-supplies': (
    <>
      <path d="M96 34c-40 0-68 24-68 56s26 52 54 52c16 0 12-14 10-22-2-9 5-14 14-14h24c22 0 34-12 34-30 0-26-30-42-68-42z" fill="#d98f00" transform="translate(5 6)" />
      <path d="M96 34c-40 0-68 24-68 56s26 52 54 52c16 0 12-14 10-22-2-9 5-14 14-14h24c22 0 34-12 34-30 0-26-30-42-68-42z" fill="#fff" stroke="#d8ced1" />
      <circle cx="60" cy="74" r="10" fill="#c8202f" />
      <circle cx="90" cy="56" r="10" fill="#1f5fd0" />
      <circle cx="122" cy="62" r="10" fill="#0b7a75" />
      <circle cx="54" cy="104" r="10" fill="#f58fb0" />
      <g transform="rotate(35 140 90)">
        <rect x="136" y="16" width="10" height="84" rx="4" fill="#74101f" />
        <rect x="134" y="98" width="14" height="16" fill="#b9adb0" />
        <path d="M134 114h14c2 14-3 22-7 30-4-8-9-16-7-30z" fill="#1f5fd0" />
      </g>
    </>
  ),
  'office-supplies': (
    <>
      <path d="M26 126h148v14H26z" fill="#064f4c" transform="translate(5 5)" />
      <rect x="26" y="124" width="148" height="14" rx="4" fill="#23161a" />
      <path d="M40 112h118v12H40z" fill="#cfd8d8" />
      <path d="M30 84c0-20 16-34 40-34h70c22 0 34 16 34 38v8H38c-5 0-8-5-8-12z" fill="#ffc42e" transform="rotate(-7 160 100)" />
      <path d="M34 88h140v8H38c-3 0-4-4-4-8z" fill="#d98f00" transform="rotate(-7 160 100)" />
      <path d="M66 62h62" stroke="#fff" strokeWidth="6" strokeLinecap="round" transform="rotate(-7 160 100)" />
      <circle cx="158" cy="106" r="8" fill="#fff" />
    </>
  ),
  'paper-products': (
    <>
      <g transform="rotate(-9 100 90)">
        <rect x="52" y="28" width="88" height="114" fill="#7fb6dc" />
        <rect x="46" y="22" width="88" height="114" fill="#ffc42e" />
      </g>
      <g transform="rotate(6 100 90)">
        <path d="M66 28h66l24 24v96H66z" fill="#7fb6dc" transform="translate(5 5)" />
        <path d="M66 28h66l24 24v96H66z" fill="#fff" stroke="#d8ced1" />
        <path d="M132 28l24 24h-24z" fill="#d5dfe6" />
        <path d="M80 70h60M80 86h60M80 102h60M80 118h38" stroke="#1f5fd0" strokeWidth="3" strokeLinecap="round" />
      </g>
    </>
  ),
  'desk-accessories': (
    <>
      <rect x="76" y="20" width="12" height="70" rx="3" fill="#1f5fd0" transform="rotate(-10 82 90)" />
      <path d="M102 26l7-14 7 14v66h-14z" fill="#ffc42e" />
      <path d="M106 18l3-6 3 6z" fill="#23161a" />
      <rect x="126" y="22" width="16" height="74" rx="2" fill="#fff" transform="rotate(12 134 96)" />
      <path d="M58 74h88l-7 72H65z" fill="#74101f" />
      <path d="M118 74h28l-7 72h-23z" fill="#4c0812" />
      <rect x="54" y="68" width="96" height="12" rx="4" fill="#8f1320" />
      <path d="M80 98h32" stroke="#ffc42e" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
}

const PARCEL = (
  <>
    <path d="M44 62l56-24 56 24v60l-56 26-56-26z" fill="#fff" />
    <path d="M100 86l56-24v60l-56 26z" fill="#cbbcc0" />
    <path d="M72 50l56 24v20l-12 5V79L60 55z" fill="#74101f" />
  </>
)

export default function CategoryArt({ category, className = '', align = 'xMidYMid' }) {
  return (
    <svg viewBox="0 0 200 160" preserveAspectRatio={`${align} meet`} className={`overflow-visible ${className}`} aria-hidden="true">
      {ART[slugify(category)] || PARCEL}
    </svg>
  )
}
