# PulsarPoint

Astro generates 11 public pages, a branded 404, and three example reports. Cloudflare Workers Static Assets serves the build. A TypeScript Worker handles the contact form. The white Pulsar design uses local Inter and IBM Plex Mono fonts, geometric illustrations, and small scripts for navigation, service examples, and contact.

## Local development

Use Node.js 24 LTS or newer and npm. Start in this directory.

```sh
npm ci
npm run dev
```

For Worker routing and form behavior run `npm run preview`. It builds the site and runs Wrangler on [localhost port 8796](http://127.0.0.1:8796). In a second terminal run `npm run test:routing`. Astro development mode alone does not run the Worker.

With no credentials the contact page shows the direct email address, and online sending is disabled. No secrets are needed to check the site locally. Production builds must include a public Turnstile key. The Worker requires its own two secrets.

## Verify a release

```sh
npm run verify
```

This builds the static files, checks Astro and TypeScript, runs the static inventory and Worker tests with fake providers and performs a Wrangler dry run. No deployment occurs. The separate routing test checks deployed-style requests against the local preview. Use `npm run format` for source formatting.

## Configure email and deploy

1. In [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/get-started/) create a managed widget. Include each intended hostname, including the Workers preview hostname used for acceptance. Copy `.env.example` to `.env` and set `PUBLIC_TURNSTILE_SITE_KEY` to the widget's **public** key. A change requires a rebuild. Leave `PUBLIC_NOINDEX` unset for production. For an isolated review build use `PUBLIC_NOINDEX=true`.
2. Verify the sending domain in [Resend](https://resend.com/docs/send-with-cloudflare-workers). Review `CONTACT_FROM` and `CONTACT_TO` in `wrangler.jsonc`. The defaults are website@pulsarpoint.com and info@pulsarpoint.com. The sender must be authorized in Resend. Use a controlled recipient for prelaunch checks. Confirm rate-limit namespace 31704 is available in the target Cloudflare account.
3. Run `npx wrangler login` and `npx wrangler whoami` to select the correct account. The Worker name is `pulsarpoint-site`. For its **first deployment**, create a private JSON file outside the repository with just the keys `TURNSTILE_SECRET_KEY` and `RESEND_API_KEY`, each mapped to its real secret. Set `WORKER_SECRETS_FILE` to that file's absolute path. Keep the file out of source control. Use the first command below once, then use the second on later releases when the secrets are already installed.

```sh
npm run deploy -- --secrets-file "$WORKER_SECRETS_FILE"
npm run deploy
```

The deploy script verifies the build and refuses missing or known test widget keys. Wrangler checks required secrets. Only the Worker and `dist/` are deployed. For local development of real delivery, copy `.dev.vars.example` to ignored `.dev.vars` and use dedicated development credentials and a controlled mailbox. Provider calls with real keys can send real mail. Never put the secret keys in a PUBLIC_ variable.

4. Check the generated workers.dev address before moving traffic. Verify the contact workflow with a controlled recipient, check inbox delivery and Reply-To, and confirm the production recipient. Review privacy text, credentials, contact details and report examples with the business. Only then attach `www.pulsarpoint.com` as a Workers custom domain. Configure the apex to redirect to www while preserving paths and queries. Check existing DNS records and leave email records alone. Remove any preview noindex setting and ensure the final build uses the production widget.
5. Retain the previous origin and DNS configuration for first-cutover rollback. On later releases use Workers deployment history to restore a known working version. Validate contact delivery after any rollback.

## Maintenance

- Edit the six Markdown files under `src/content/services/`. Each filename is its original public slug. The front matter controls order, service label, question, example finding, and any PDF. The service index, homepage selector, details, footer and PDF generator use these records.
- Edit shared navigation and page metadata in `src/layouts/Site.astro`, office details in `src/components/Offices.astro`, and styles in `src/styles/site.css`. Update `astro.config.mjs`, `public/robots.txt`, canonical tests, and contact settings together if the domain changes.
- `scripts/artwork.mjs` generates SVGs, favicons and the social preview. Edit the source instead of generated images. The build also produces the sitemap and sample PDF endpoints. Public reports contain fictional examples only.
- `public/_headers` and `public/_redirects` apply to static responses. `/api/contact` runs Worker code first, checks the origin, size, field values, request rate and Turnstile result, and forwards plain text with an idempotency key. There is no application database. Quote and admin pages are absent.
- `reference/` is local, ignored and excluded from deployment. Never use the repository root as the assets directory. See [the implementation notes](docs/plan.md) for the launch checklist.
