# LittleVerse

Little Panwar’s professional portfolio. The entry offers a real-time, first-person museum and a server-rendered professional profile. The included content comes from the supplied biography. Workspace CRM is a concept with fictional demo data. All initial credentials are planned.

## Run locally

Use Node.js 24 and npm. Run from this directory.

```sh
npm ci
npm run owner
npm run build
npm start
```

Save the password printed by the owner command in a password manager. It is shown once. Sign in at [the owner dashboard](http://localhost:3000/admin). Repeating the command rotates the password and revokes all sessions. For development, use `npm run dev`. Stop the development server before starting production on the same port.

The private database is created on first use in `data/littleverse.db`. A fresh copy of the source starts with the approved public content. The database, passwords, messages, unpublished uploads and browser test results are excluded from the source archive.

## Visit

| Address | Purpose |
| --- | --- |
| / | Cinematic entrance, quick profile, world map and preferences |
| /universe | Central atrium with six interactive topic nodes |
| /about, /projects, /certifications, /journey | Identity, project, credential and career galleries |
| /grc, /innovation, /skills, /contact | Risk, automation, skills and meeting rooms |
| /profile | Professional profile without a 3D dependency |
| /profile/ROOM | Independent, text-first gallery for each room |
| /projects/workspace-crm | Workspace CRM concept and interactive callback simulation |
| /profile/grc/risk-assessment | Fictional likelihood and impact exercise |
| /privacy | Privacy notice and statistics preference |
| /admin | Owner tools |

Move with WASD or arrow keys. Drag to look or use Q and R to turn. Tap the floor to walk and tap signs, objects or workstations to open content. E interacts with a nearby exhibit. The lower-left reset button restores the current room’s starting position. M opens the map and Escape releases controls. On touch devices, the left joystick moves and dragging elsewhere looks around. Quick profile is always available in the top bar.

## Architecture

Next.js App Router, React and TypeScript handle browser and server content. Three.js is loaded on demand. Custom geometry, a Fresnel shader, point clouds, generated city and metal textures, batched static meshes, room culling and an optional planar reflection make up the world. Door alignment uses the same eight radial axes as movement and the teleport map. Gallery workstations are built from the published entries, six at a time. The end-of-room control advances exhibits. The map remembers rooms visited in the current browser.

The implementation uses direct Three.js, custom planar collision geometry, native dialogs and CSS motion. The runtime is self-contained. The source is in `components/world` and `lib/world.ts`. The environment is built procedurally. No Blender or glTF importer is required.

Node’s SQLite driver stores relational data and private files together. The SQL view filters published entries by room visibility. The server is the only database client. The API checks owner sessions on private operations. The single-server design enforces the owner's permissions at the application layer. PostgreSQL row-level security would require a separate database migration. The media endpoint checks current public references or a valid owner session on every read. Drafts do not appear in the public search, rooms, sitemap, CV or profile. The search guide ranks approved public records locally. It has no generative model, system prompt, external API or access to private records.

## Verify

```sh
npm run build
npx playwright install --with-deps chromium
npm test
npm audit --omit=dev
```

The tests use an isolated database and a production server on loopback port 3100. The test server creates its own temporary owner password and disables outgoing notifications. Local runs prefer an existing Chromium installation. Generated test databases under `data/test-*` may be discarded after a run. Keep real data separate when deploying.

See the [owner handbook](docs/owner.md), [deployment guide](docs/deploy.md) and [asset credits](docs/assets.md).
