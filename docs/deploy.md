# Deployment guide

## Runtime

Use one Node.js 24 server with a writable persistent local volume. A small VM or a persistent-disk Node service is suitable. Allow enough RAM to complete a Next.js build. Bind the application on port 3000 behind a TLS proxy. A static export omits the private server routes. Disposable filesystems and multiple independent replicas would lose or split the database.

1. Connect the Git repository to your host or copy the release source to the server. Install the exact dependencies with `npm ci`. Keep the full repository including `migrations` in the working directory.
2. Set the environment variables shown in `.env.example`. Use your HTTPS URL for `PUBLIC_ORIGIN` without a trailing slash. Use an absolute path on the persistent volume for `LITTLEVERSE_DATA`. The running account must have exclusive read and write access to this directory. Never place it inside `public`.
3. Run `npm run build`. Run `npm run owner` once in a private shell on the host, with the same storage path as the application. This command prints a fresh sign-in password, unless you set `NEW_OWNER_PASSWORD` in the shell using a password manager. The setup script reads exported environment variables. It does not load .env files automatically. Never run this command on every release.
4. Start the service with `npm start`. Configure the process supervisor to restart it after failure or reboot. The app reads the initial migration and creates the seed content if no profile exists. The schema lives in `migrations/001.sql`. Back up the database before any migration.
5. Point the domain to the hosting provider and provision TLS. Forward the original host and protocol. Have the edge proxy replace any client-supplied real-IP and forwarded-for headers with the trusted client address. Enforce HTTPS, strict transport security, a request body limit of 9 MB and traffic limits at the edge. Allow same-origin requests and downloads. Bypass shared caches for API paths, profile content and dynamic HTML.
6. Test the site in an anonymous window. Check all links, both profile paths, the downloadable CV and a contact enquiry. Verify `/api/admin` returns 401 when signed out. Verify the session cookie is secure on HTTPS. Visit `/sitemap.xml` to review public URLs. Check the profile and privacy notice against your actual use and applicable obligations.

## Persistence and permissions

The database uses WAL mode. Use a SQLite-aware backup service or a consistent SQLite backup while the service is live. Alternatively stop the service before copying the entire private directory, including any WAL files. Encrypt the disk and backups, restrict operator access, test restoration and agree a retention schedule. Restoring an old database may restore old access credentials. Rotate credentials and check permissions after recovery. The initial content is seeded once. Edit the dashboard or migrate the data for later changes.

The private database stores salted scrypt credentials, digests of random eight-hour session tokens, and owner-only contact records. Requests go through a same-origin API. The public data view excludes drafts and hidden rooms. Unreferenced files require a valid owner session. Transient abuse counters use hashed keys and expire on subsequent requests. There is no public database connection or open account registration. For managed multi-user hosting, migrate to a managed database and object store with corresponding access policies before scaling out.

## Email

The inbox works with no third-party service. For notifications, configure a verified sender at Resend, then set `RESEND_API_KEY`, `ENQUIRY_FROM` and `ENQUIRY_TO` on the server. Delivery is best effort after persistence. Check server logs for delivery failures. The notification contains only the enquiry type and a reminder to check the dashboard. The site never sends replies automatically.

## GitHub Actions

Push the repository to an authorised GitHub remote. The verification job installs dependencies and Chromium, checks dependencies, builds the application and runs browser tests in an isolated database. Use branch protection to require passing checks before merging.

To enable the optional deployment step, configure a production environment with required reviewers, an HTTPS `DEPLOY_HOOK` secret for your hosting service, and a repository variable `PUBLISH_ENABLED=true`. Configure the service to rebuild the approved main branch with persistent storage. Start the workflow manually on main and approve the environment after the checks pass. Check which revision the provider deployed and verify the resulting URL. The webhook initiates a release and does not poll provider health.

## Known boundaries

The supplied application uses a single owner account, fixed room geometry, a manual stepped tour, a local search guide and private local storage. No hosted database, email account, external AI service, repository import, domain or third-party deployment is provisioned by the source. The graphics engine requires WebGL 2. If the browser cannot create a context, the professional pages remain available. High graphics adds planar reflections. Test real touch devices and hardware-accelerated browsers before public launch. The included tests use Chromium and software WebGL. They do not establish performance on other devices or replace an independent security or accessibility review.
