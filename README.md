# LittleVerse · Little Panwar

A motion portfolio for Little Panwar, a Business Management student at Middlesex University London. The photo-led homepage introduces Little’s work, leadership, interests and contact form. Workspace CRM is a concept. The handoff simulation and risk exercise use fictional information. All initial certifications are clearly marked as planned.

## Local setup

Use Node.js 24 with npm. In this directory run

```sh
npm ci
npm run owner
npm run build
npm start
```

Save the password printed by the owner command in a password manager. Repeating the command rotates the password and revokes active sessions. Sign in at [the owner dashboard](http://localhost:3000/admin). For development, use `npm run dev` on port 3000 instead of starting the production server.

The private database is created on first use in `data/littleverse.db`. New installations include the two edited portrait cutouts in `assets` and public portfolio entries in `lib/seed.ts`. For an existing installation, the update adds the second photo field and replaces the previous default section names while preserving entries, custom text, account and inbox. The source archive excludes the working database, passwords, private uploads, messages and browser test results.

## Navigation

| Address | Purpose |
| --- | --- |
| / | Animated introduction and scrolling portfolio |
| /#about, /#projects, /#journey, /#contact | About, work, experience and enquiries |
| /profile | Full professional profile and CV |
| /projects/workspace-crm | Workspace CRM concept and interactive callback simulation |
| /profile/grc/risk-assessment | Fictional likelihood and impact exercise |
| /about, /projects, /certifications, /journey | Individual portfolio sections |
| /grc, /innovation, /skills, /contact | Risk, automation, skills and contact pages |
| /privacy | Privacy notice and preferences |
| /admin | Owner dashboard |

The opening can be dismissed by scrolling, Escape or the skip control. The footer offers replay, search and motion settings. Motion follows the visitor's device preference by default. The CV download uses published records unless the owner selects an uploaded PDF.

## Architecture

The site uses Next.js App Router, React, TypeScript, CSS keyframes, inline SVG and IntersectionObserver. Navigation uses ordinary anchors and pages. The browser needs no 3D renderer. There is no external font or model service. The guide searches public content locally.

SQLite stores structured data and private files. Only the server accesses the database. A SQL view filters published entries by section visibility. The server checks owner sessions for private operations and checks references for media access. The physical schema uses the original internal section key `room` for compatibility. The signed-in dashboard controls both photo slots, content, section names and visibility, and contact messages. No public signup is available.

## Quality checks

```sh
npm run build
npx playwright install --with-deps chromium
npm test
npm audit --omit=dev
```

The tests use an isolated database and a production server on loopback port 3100. The test server creates a temporary owner password and disables outgoing email. Local tests prefer an existing Chromium installation and run with WebGL disabled. Generated test databases in `data/test-*` may be discarded after a run.

See the [owner handbook](docs/owner.md), [deployment guide](docs/deploy.md) and [asset credits](docs/assets.md).
