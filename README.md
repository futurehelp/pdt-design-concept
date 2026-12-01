# PDT Partners — independent design concept

Drew’s portfolio concept reimagines the PDT Partners homepage around its approach to quantitative research, its culture, and a clear path to open roles. Visit the firm’s website for company information and its recruiting process. [PDT Partners](https://pdtpartners.com/) · [Official careers page](https://pdtpartners.com/careers) · [Open roles on Greenhouse](https://job-boards.greenhouse.io/pdtpartners)

## Preview locally

The site uses plain HTML and CSS. From the repository root, start a static server with `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local preview](http://127.0.0.1:8000).

## Deploy on Vercel

Import the GitHub repository from the Vercel dashboard. Use the Other framework preset, the repository root, and a blank build command. The site serves directly from the repository without installing dependencies. [Vercel setup for static projects](https://vercel.com/docs/builds/configure-a-build#skip-build-step)

Applications go through PDT’s official Greenhouse board. The concept contains no application forms or analytics. Vercel sends `X-Robots-Tag: noindex` and a content security policy that limits the page to inline stylesheets and same-origin images.
