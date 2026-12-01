# PDT Partners — independent homepage modernization

Drew’s portfolio concept uses slate-blue typography, original black-and-white office photography, and PDT’s official favicon. The homepage introduces PDT’s work and culture and links to its official recruiting and investor destinations.

## Run locally

Requires Node.js 22 or newer.

```bash
npm ci
npm run dev
```

Open [the local homepage](http://localhost:3000). To generate the production files in `out/`, run `npm run build`. Run `npm run typecheck` to check the TypeScript types.

## How it works

- Next.js App Router and TypeScript produce a static export. Vercel serves the pages, assets and runtime bundles.
- Motion for React adds small hover, press and reveal transitions and respects the browser’s reduced-motion setting.
- The signal lab uses deterministic illustrative data and renders it entirely in the browser. It progressively enables WebGPU when available and includes a non-GPU fallback.
- The production build applies a content security policy to the generated HTML. Vercel adds security headers for framing, forms and browser permissions.

Visit [PDT Partners](https://pdtpartners.com/) for official information and the [official Greenhouse board](https://job-boards.greenhouse.io/pdtpartners) for applications.
