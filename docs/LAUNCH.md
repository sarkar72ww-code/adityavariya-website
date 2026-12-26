# Launch and backup guide

You need a host that runs Node.js 22+, a PostgreSQL 16+ database, and access to the domain's DNS. Keep all accounts in the founder's own name, with two-step verification on.

## Launch for free (Neon + Render)
The website sleeps after 15 minutes without visitors and then takes about a minute to open. Free plans have monthly limits; check them on each provider's site.

1. At neon.com, create a project in the Singapore region with PostgreSQL 16. Copy its connection string. Treat it like a password.
2. At render.com, choose **New > Blueprint**, then this repository and its branch. `render.yaml` is the free setup.
3. When asked, paste the connection string as `DATABASE_URL`, and enter `ADMIN_EMAIL` and a new `ADMIN_PASSWORD` (12+ characters).
4. After you have signed in once, delete `ADMIN_PASSWORD` from the website's **Environment** page.
5. Test on the `.onrender.com` address, then add the domain (step 4 of the next section).

Lost admin password on the free plan: set `ADMIN_EMAIL`, a new `ADMIN_PASSWORD` and `ADMIN_RESET=yes` in **Environment**, redeploy, sign in, then delete `ADMIN_PASSWORD` and `ADMIN_RESET`.

## Launch on paid Render (no sleeping)
Choose `render.paid.yaml` as the Blueprint path. It sets up the website and database together, on paid plans. A free Render database expires after 30 days, so do not use one for real clients.

1. Sign up at render.com with the GitHub account that owns this repository and add a payment method.
2. **New > Blueprint**, choose this repository and its branch, check the price shown, then apply.
3. When the website is live, open its **Shell** and run `npm run admin:create`.
4. In the website's **Settings > Custom Domains**, add `adityavariya.in` first, so `www` redirects to it. Enter the DNS records Render shows at your domain provider, and remove old records or forwarding that conflict.
5. To run `scripts/backup.sh` from your computer, first allow your IP address in the database's access settings, use the external database URL and set `DATABASE_SSL=require`.

## Launch on another host
1. Create the database. Set `DATABASE_URL`, `DATABASE_SSL=require` (for a database reached over the internet) and `SITE_URL=https://adityavariya.in` on the host **before building**.
2. Build with `npm ci && npm run build`. Start with `npm start`.
3. Run `npm run db:migrate` once now, and again after every code update.
4. Run `npm run admin:create` and choose a long, unique password.
5. Point `adityavariya.in` to the host, using the DNS values the host gives you. Turn on HTTPS. Sign-in works only over HTTPS.
6. Redirect `www.adityavariya.in` to `adityavariya.in`.

If you run your own server, keep the app behind a web server such as Caddy or Nginx that adds the visitor's address to `X-Forwarded-For`, and do not expose port 3000. Sign-in limits depend on that address. If a CDN is placed in front as well, configure the web server to pass on the real visitor address.

## Before going public
- [ ] Business email added in Website content
- [ ] Privacy Policy, Terms and Refund Policy checked by a lawyer
- [ ] Test booking and message sent, seen in the admin panel, then deleted
- [ ] Test client created, signed in, then deleted
- [ ] A backup made and restored to a spare database
- [ ] Final approval by the founder

## Backups
Turn on the database host's daily backups, and also make your own at least weekly and before every update:

```
scripts/backup.sh
scripts/restore.sh backups/<file>.dump
```

Both need the PostgreSQL client tools, the same major version as the database or newer. **Restoring replaces all current data.** Backups contain client information: store them encrypted, away from the server, and delete old ones.

## If the admin password is lost
Run `npm run admin:create` again with the same email. It sets a new password and signs out every device.

## Maintenance
Monthly, run `npm outdated` and `npm audit`, update on a copy first, run the tests, then deploy.
