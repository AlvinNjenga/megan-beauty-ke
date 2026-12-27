import { products } from "../data/catalogue";

// Position each cutout by its centre in the 600 × 350 artwork.
type Placement = [id: string, x: number, y: number, height: number, tilt: number];
const arrangements: Record<string, Placement[]> = {
  makeup: [["081", 187, 206, 264, -14], ["061", 422, 202, 235, 14], ["071", 308, 181, 294, -2]],
  skincare: [["039", 183, 211, 229, -13], ["047", 411, 193, 268, 13], ["031", 299, 174, 297, -3]],
  fragrance: [["048", 184, 212, 254, -15], ["065", 414, 203, 262, 14], ["135", 296, 178, 296, -3]],
  "body-care": [["000", 178, 201, 262, -14], ["009", 318, 175, 306, 5], ["019", 422, 239, 167, 12]],
  "beauty-tools": [["069", 389, 176, 207, 11], ["060", 200, 199, 254, -11]],
  "hair-care": [["074", 368, 199, 252, 16], ["074", 232, 177, 302, -12]],
  wellness: [["032", 162, 222, 220, -14], ["012", 438, 203, 225, 14], ["002", 298, 179, 271, -3]],
  all: [["033", 177, 197, 267, -15], ["135", 306, 176, 294, 3], ["072", 423, 216, 243, 16]],
  "new-in": [["118", 153, 210, 245, -14], ["142", 440, 211, 222, 12], ["122", 291, 178, 286, -3]],
  featured: [["071", 180, 207, 233, -13], ["055", 305, 181, 303, 3], ["039", 419, 222, 222, 15]],
};

export function CollectionArt({ slug }: { slug: string }) {
  const items = arrangements[slug];
  const names = items.map(([id]) => products.find(p => p.id === id)!.name);
  return (
    <svg className="collection-art" viewBox="0 0 600 350" role="img"
      aria-label={[...new Set(names)].join(", ")}>
      <defs>
        <linearGradient id="satin">
          <stop stopColor="#ad651e" />
          <stop offset=".16" stopColor="#ffde8b" />
          <stop offset=".28" stopColor="#fff2be" />
          <stop offset=".45" stopColor="#d59842" />
          <stop offset=".62" stopColor="#eebc68" />
          <stop offset=".81" stopColor="#fff1bb" />
          <stop offset=".94" stopColor="#e6b365" />
          <stop offset="1" stopColor="#a86521" />
        </linearGradient>
        <linearGradient id="fold" x2=".2" y2="1">
          <stop stopColor="#88451c" />
          <stop offset=".5" stopColor="#e5a851" />
          <stop offset="1" stopColor="#ffde92" />
        </linearGradient>
        <path id="glint" d="M0-22 Q1-1 15 0 Q1 1 0 22 Q-1 1-15 0 Q-1-1 0-22" fill="white"/>
        <path id="ribbon" d="M-80 369 C118 473 464 198 540 255 Q562 272 581 340 C497 255 166 534 -80 420Z"/>
        <filter id="weave" colorInterpolationFilters="sRGB">
          <feTurbulence baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/>
          <feComposite in2="SourceGraphic" operator="in"/>
        </filter>
      </defs>
      <path fill="url(#fold)" d="M540 255 Q589 293 776 101 L1120 -120 1120 -20 776 169 Q644 323 581 340Z"/>
      <path className="ribbon-top" fill="url(#satin)" d="M111-80 C121 39 -94 228 122 272 Q296 309 344 401 L403 387 C278 177 -57 296 200-80Z"/>
      <path className="ribbon-side" fill="url(#satin)" d="M-220 46 Q188 -14 75 169 C4 271 294 174 403 387 L344 401 C268 265 -93 327 26 126 Q78 42 -220 100Z"/>
      <use href="#glint" x="95" y="89"/>
      <use href="#glint" x="508" y="111"/>
      <use href="#glint" transform="translate(534 90) scale(.48)"/>
      {items.map(([id, x, y, height, tilt], i) => (
        <image key={i} href={`${import.meta.env.BASE_URL}assets/collections/${id}.webp`}
          x={x-150} y={y-height/2} width="300" height={height}
          transform={`rotate(${tilt} ${x} ${y})`} />
      ))}
      <use href="#ribbon" fill="url(#satin)" stroke="#ffdf92" strokeWidth="1.5"/>
      <use href="#ribbon" filter="url(#weave)" opacity=".22"/>
    </svg>
  );
}
