# Jewel One — The Temple Collection

A scroll-driven temple jewellery website built with React, TypeScript, Vite and Tailwind CSS.
Scrolling plays a 360-frame film on a canvas, with product cards, a shop, a bag and a booking form.

Jewel One is a concept brand: the pieces, prices and imagery are fictional.

## Run it

    npm install
    npm run dev

## Build

    npm run build    # output in dist/

## Where to edit

- Copy and prices: `src/content.ts`
- New ornaments and the WhatsApp number: `src/ornaments.ts`
- Scroll-to-film timing: `src/lib/timeline.ts`
- Film frames: `public/frames/d` (if you replace them, regenerate `src/lib/blendMask.ts`)
