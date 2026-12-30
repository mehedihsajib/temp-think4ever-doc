This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Page dates and sitemap

Before the build, `scripts/page-dates.mjs` works out two dates per page from git history and writes them to `src/generated/page-dates.json` (not committed):

- **published**: the page's first commit, counting the old HTML page it replaced (from the redirects in `public/.htaccess`).
- **modified**: the last commit that changed its own source file, skipping site-wide commits.

They go into each page's JSON-LD (`datePublished`, `dateModified`; not shown on the page). After the build, `scripts/generate-sitemap.mjs` writes `out/sitemap.xml` (served at https://think4ever.com/docs/sitemap.xml) with `modified` as `<lastmod>`. Build with `npm run build` (not `next build` alone) from a full, not shallow, git clone. Run `npm run sitemap` after a build to regenerate the sitemap alone.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
