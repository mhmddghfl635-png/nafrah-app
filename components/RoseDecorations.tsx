import type { SVGProps } from "react";

const GOLD = "#D4AF37";
const BLUSH = "#E8B4B8";

type DecorationProps = SVGProps<SVGSVGElement> & {
  gold?: string;
  blush?: string;
};

/**
 * Delicate botanical corner ornament for the Rose invitation card.
 * Rotate or mirror with CSS to decorate the other three corners.
 */
export function FloralCorner({
  gold = GOLD,
  blush = BLUSH,
  ...props
}: DecorationProps) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="rose-corner-gold" x1="12" y1="12" x2="190" y2="190">
          <stop stopColor="#F5E6A8" />
          <stop offset=".48" stopColor={gold} />
          <stop offset="1" stopColor="#A98222" />
        </linearGradient>
        <linearGradient id="rose-corner-blush" x1="70" y1="70" x2="160" y2="160">
          <stop stopColor="#F7DADD" />
          <stop offset="1" stopColor={blush} />
        </linearGradient>
      </defs>

      <g stroke="url(#rose-corner-gold)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 8C58 8 77 24 91 53C105 82 119 103 151 119C174 130 194 133 212 133" />
        <path d="M8 25C48 25 67 39 79 63C91 88 108 112 137 130C160 144 185 151 212 151" opacity=".72" />
        <path d="M25 8C25 48 39 67 63 79C88 91 112 108 130 137C144 160 151 185 151 212" opacity=".72" />
        <path d="M8 8C8 58 24 77 53 91C82 105 103 119 119 151C130 174 133 194 133 212" opacity=".55" />
        <path d="M57 49C43 34 34 34 27 40C26 52 39 63 57 65C67 59 67 53 57 49Z" fill="url(#rose-corner-blush)" stroke={gold} />
        <path d="M79 76C66 59 55 58 48 65C49 78 62 88 80 89C89 82 88 77 79 76Z" fill="url(#rose-corner-blush)" stroke={gold} />
        <path d="M105 101C91 85 80 85 73 93C75 106 89 116 106 115C115 108 114 103 105 101Z" fill="url(#rose-corner-blush)" stroke={gold} />
        <path d="M49 57C34 43 23 44 18 52C21 65 35 73 52 69C59 62 57 58 49 57Z" fill="url(#rose-corner-blush)" stroke={gold} />
        <path d="M75 80C61 69 50 71 46 80C50 92 64 97 80 91C85 83 82 80 75 80Z" fill="url(#rose-corner-blush)" stroke={gold} />
        <path d="M99 106C86 95 75 98 72 107C77 119 91 123 106 116C110 108 107 105 99 106Z" fill="url(#rose-corner-blush)" stroke={gold} />
        <path d="M91 53C81 43 78 31 84 23C96 30 101 42 96 55" fill={blush} opacity=".55" />
        <path d="M119 119C131 108 143 105 151 112C143 124 130 130 117 125" fill={blush} opacity=".55" />
        <path d="M53 91C43 81 31 78 23 84C30 96 42 101 55 96" fill={blush} opacity=".55" />
        <path d="M119 151C108 163 105 175 112 183C124 175 130 162 125 149" fill={blush} opacity=".55" />
        <path d="M150 119C157 107 168 100 179 104C175 119 164 128 150 127" fill={blush} opacity=".45" />
        <path d="M119 151C107 158 100 169 104 180C119 176 128 165 127 151" fill={blush} opacity=".45" />
      </g>
      <g fill={gold}>
        <circle cx="91" cy="53" r="2.5" />
        <circle cx="119" cy="119" r="2.5" />
        <circle cx="53" cy="91" r="2.5" />
        <circle cx="151" cy="151" r="2" />
        <circle cx="35" cy="35" r="1.8" />
      </g>
      <path d="M15 15C49 15 69 30 83 57" stroke={blush} strokeWidth="1" strokeDasharray="2 5" opacity=".8" />
    </svg>
  );
}

/** Symmetrical ornamental rule, intended to sit beneath the couple's names. */
export function OrnamentalDivider({
  gold = GOLD,
  blush = BLUSH,
  ...props
}: DecorationProps) {
  return (
    <svg
      viewBox="0 0 520 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="فاصل زخرفي ذهبي ووردي"
      {...props}
    >
      <defs>
        <linearGradient id="rose-divider-gold" x1="0" y1="37" x2="520" y2="37">
          <stop stopColor={gold} stopOpacity="0" />
          <stop offset=".22" stopColor={gold} />
          <stop offset=".5" stopColor="#F4E3A2" />
          <stop offset=".78" stopColor={gold} />
          <stop offset="1" stopColor={gold} stopOpacity="0" />
        </linearGradient>
      </defs>
      <g stroke="url(#rose-divider-gold)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 37H211C229 37 237 27 249 37C261 47 269 37 287 37H512" />
        <path d="M24 29H190C214 29 225 20 240 34M24 45H190C214 45 225 54 240 40" opacity=".62" />
        <path d="M496 29H330C306 29 295 20 280 34M496 45H330C306 45 295 54 280 40" opacity=".62" />
        <path d="M260 9C246 20 246 28 260 37C274 28 274 20 260 9Z" fill={blush} />
        <path d="M260 65C246 54 246 46 260 37C274 46 274 54 260 65Z" fill={blush} />
        <path d="M242 37C249 25 255 22 260 22C265 22 271 25 278 37C271 49 265 52 260 52C255 52 249 49 242 37Z" fill="#F8E9E8" />
        <path d="M220 37C229 27 237 27 246 37C237 47 229 47 220 37ZM300 37C291 27 283 27 274 37C283 47 291 47 300 37Z" fill={blush} />
      </g>
      <g fill={gold}>
        <circle cx="260" cy="37" r="3.4" />
        <circle cx="211" cy="37" r="2" />
        <circle cx="309" cy="37" r="2" />
        <circle cx="180" cy="37" r="1.5" />
        <circle cx="340" cy="37" r="1.5" />
      </g>
    </svg>
  );
}

/** Beveled, dimensional gold wax seal for the centre of the unopened envelope. */
export function GoldWaxSeal({
  gold = GOLD,
  blush = BLUSH,
  ...props
}: DecorationProps) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="ختم شمعي ذهبي مزخرف"
      {...props}
    >
      <defs>
        <radialGradient id="rose-seal-face" cx="35%" cy="25%" r="78%">
          <stop stopColor="#FFF4C9" />
          <stop offset=".28" stopColor="#E8D28A" />
          <stop offset=".62" stopColor={gold} />
          <stop offset="1" stopColor="#98701B" />
        </radialGradient>
        <linearGradient id="rose-seal-edge" x1="25" y1="18" x2="136" y2="145">
          <stop stopColor="#FFF0B4" />
          <stop offset=".45" stopColor="#C29A32" />
          <stop offset="1" stopColor="#795714" />
        </linearGradient>
        <filter id="rose-seal-shadow" x="0" y="0" width="160" height="160" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <ellipse cx="82" cy="137" rx="49" ry="9" fill="#5C4320" opacity=".24" filter="url(#rose-seal-shadow)" />
      <path d="M80 9C89 9 94 17 102 18C111 19 119 16 125 23C132 30 128 39 132 47C136 55 145 61 143 70C141 80 132 84 131 93C130 102 135 111 129 119C123 127 113 125 104 130C96 135 91 145 81 145C71 145 65 136 56 132C47 128 36 130 30 122C24 114 29 104 27 95C25 86 15 79 17 69C19 60 29 55 31 46C33 37 29 27 36 21C43 15 53 19 62 17C70 15 73 9 80 9Z" fill="url(#rose-seal-edge)" stroke="#F8E9B2" strokeWidth="2" />
      <path d="M80 19C88 19 93 25 100 26C108 27 115 24 120 30C125 36 121 44 125 51C129 59 137 63 135 71C133 79 125 83 124 91C123 99 128 106 123 113C118 120 109 117 101 122C93 126 89 136 80 136C71 136 66 128 58 124C50 120 41 123 36 116C31 109 35 101 33 93C31 85 22 79 24 71C26 63 34 59 36 51C38 43 34 36 40 30C46 24 54 27 62 25C70 23 73 19 80 19Z" fill="url(#rose-seal-face)" stroke="#FFF0BD" strokeWidth="1.5" />
      <path d="M80 30C88 39 93 42 103 43C94 51 90 57 90 68C82 62 78 62 70 68C70 57 66 51 57 43C67 42 72 39 80 30Z" fill={blush} stroke="#FFF0C6" strokeWidth="1.5" />
      <path d="M80 49C92 60 96 68 96 80C96 93 89 104 80 112C71 104 64 93 64 80C64 68 68 60 80 49Z" fill="#F7E8B7" fillOpacity=".88" stroke="#A98222" strokeWidth="1.5" />
      <path d="M80 61C84 69 88 73 96 80C88 87 84 91 80 100C76 91 72 87 64 80C72 73 76 69 80 61Z" fill="url(#rose-seal-edge)" stroke="#FFF1C6" strokeWidth="1.5" />
      <path d="M80 69C83 75 85 77 91 80C85 83 83 85 80 91C77 85 75 83 69 80C75 77 77 75 80 69Z" fill={blush} stroke="#FFF7DB" strokeWidth="1.2" />
      <g fill="#FFF5CF">
        <circle cx="80" cy="27" r="2" />
        <circle cx="121" cy="80" r="2" />
        <circle cx="80" cy="128" r="2" />
        <circle cx="39" cy="80" r="2" />
      </g>
      <path d="M48 43C57 34 66 31 75 31" stroke="#FFF9DE" strokeWidth="2" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}

export default function RoseDecorations() {
  return (
    <div className="pointer-events-none" aria-hidden="true">
      <FloralCorner className="absolute left-0 top-0 h-28 w-28" />
      <OrnamentalDivider className="mx-auto h-auto w-full max-w-md" />
      <GoldWaxSeal className="h-20 w-20" />
    </div>
  );
}
