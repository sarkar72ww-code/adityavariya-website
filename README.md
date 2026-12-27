# adityavariya.in

**Live website: the `docs` folder.** Plain HTML and CSS published by GitHub Pages, with no server or database.
The pages are generated from `simple-site`. Edit text in `simple-site/build.mjs`, set the email and WhatsApp number at the top of `simple-site/contact.js`, then run `npm install` and `npm run build:simple`.
The domain adityavariya.in is set by `docs/CNAME`. Do not delete that file.

Everything else here is the optional full version with client login and admin panel, which needs separate hosting.

## Full version

Website, private client area and admin panel for the Aditya Variya agency.
Built with Next.js and PostgreSQL. There is no payment gateway, analytics, or automatic email.

- [Management guide](guides/MANAGEMENT.md): daily use of the admin panel
- [Launch and backup guide](guides/LAUNCH.md): hosting, domain, backups, recovery

## Run it on a computer

Requires Node.js 22+ and PostgreSQL 16+.

```
npm install
cp .env.example .env        # set DATABASE_URL, and SITE_URL=http://localhost:3000
npm run db:migrate
npm run admin:create
npm run dev
```

## Where things are

| Path | Purpose |
| --- | --- |
| `app/(site)` | Public pages and login |
| `app/portal` | Client area |
| `app/admin` | Admin panel |
| `app/actions` | Everything that writes data, with its permission checks |
| `lib/content.ts` | Default page text and policies |
| `lib/entities.ts` | Fields shown in the admin panel |
| `db/schema.sql` | Database structure |

## Tests

`npm run test:e2e` drives a real browser. Use a disposable database only. Build and start the site
locally first, then pass `ADMIN_EMAIL` and `ADMIN_PASSWORD` for a test admin.
