# Launch and backup guide

You need a host that runs Node.js 22+, a PostgreSQL 16+ database, and access to the domain's DNS. Keep all accounts in the founder's own name, with two-step verification on.

## Launch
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
