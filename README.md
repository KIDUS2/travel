# Teguwaz · ተጓዥ

**Teguwaz** ("traveler" in Amharic) keeps a traveler's memories in one place: private memories and printed books, a map of how much of Ethiopia (then the world) they've covered, and one dashboard for their YouTube, TikTok and Instagram results.

Ethiopia first, global next.

## What's in this repo

| Folder | What |
|---|---|
| `backend/` | Spring Boot 3.5 · WebFlux · R2DBC PostgreSQL · Flyway · Keycloak (JWT) · MinIO |
| `frontend/` | React · Vite · TypeScript, Ethiopian theme (flag colors, tibeb patterns, Amharic + English, Ethiopian calendar) |
| `infra/keycloak/` | Realm import for local development |
| `docker-compose.yml` | PostgreSQL, Keycloak and MinIO for local development |

## Feature status

Built one feature at a time.

| # | Feature | Backend | Frontend |
|---|---|---|---|
| 1 | Account, trips, memories, photo/video/voice upload, privacy | ✅ | ✅ connected |
| 2 | Coverage map: explore any country (drag, zoom, search), tap a place for its memories; region %, badges | computed from memories for now | ✅ |
| 3 | Book studio: create from a trip with auto-fill, page editor (drag photos, edit text, layouts, backgrounds, add/reorder pages), preview, print / PDF | ✅ | ✅ connected (ordering later) |
| 4 | Creator studio: add any number of channels on any platform (name + link); connect YouTube channels for stats, one OAuth per channel | ✅ | ✅ connected |
| — | User management: account page; admin Users page (search, roles, suspend/reactivate, activity) | ✅ | ✅ connected |
| — | Travel dashboard: memories by month, regions, places, media, privacy, trips, books | from existing APIs | ✅ |
| 5 | Policy alerts | ⏳ | ✅ UI, sample data |

## Try the UI without a backend

```bash
cd frontend
npm install
npm run dev            # demo mode is on by default: sample data, no login
```

Open http://localhost:5173.

## Run the full stack

```bash
# 1. Infrastructure
docker compose up -d postgres keycloak   # add "minio" only if you use STORAGE_TYPE=s3

# 2. Backend (Java 21)
cd backend
mvn spring-boot:run    # http://localhost:8080 — Flyway creates the tables

# 3. Frontend, connected to the backend
cd frontend
cp .env.example .env   # then set VITE_DEMO_MODE=false
npm install
npm run dev
```

Sign in with the local test users (development only): **meron** / **teguwaz-dev** is an admin, **abebe** / **teguwaz-dev** is a regular traveler. Or register a new account.

Admins are users with the Keycloak realm role `admin`, users whose email is in `ADMIN_EMAILS` when they first sign in, or users made admin on the Users page.

### Backend configuration

All settings have local defaults in `backend/src/main/resources/application.yml` and can be overridden with environment variables:

| Variable | Default |
|---|---|
| `DB_R2DBC_URL` / `DB_JDBC_URL` | `r2dbc:postgresql://localhost:5432/teguwaz` / `jdbc:postgresql://localhost:5432/teguwaz` |
| `DB_USER` / `DB_PASSWORD` | `teguwaz` / `teguwaz` |
| `KEYCLOAK_ISSUER` | `http://localhost:8180/realms/teguwaz` |
| `STORAGE_TYPE` | `local` (files in a folder) or `s3` (MinIO / SeaweedFS / S3) |
| `UPLOAD_DIR` | `./data/uploads` — where `local` storage keeps files |
| `FILE_LINK_SIGNING_KEY` | Signs file links for `local` storage. Set it in production so links survive restarts |
| `MINIO_ENDPOINT` / `MINIO_PUBLIC_ENDPOINT` | `http://localhost:9000` (only for `s3`) |
| `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` / `MINIO_BUCKET` | `teguwaz` / `teguwaz-secret` / `teguwaz-media` |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` |
| `UPLOAD_MAX_SIZE` | `200MB` |
| `YOUTUBE_API_KEY` | **Real public stats from a channel link** (subscribers, views, latest videos). Google Cloud Console → enable *YouTube Data API v3* → Credentials → Create API key → restrict it to that API. No sign-in needed. |
| `YOUTUBE_CLIENT_ID` / `YOUTUBE_CLIENT_SECRET` | Google OAuth client (Web application) with YouTube Data API v3 and YouTube Analytics API enabled |
| `YOUTUBE_REDIRECT_URI` | `http://localhost:8080/api/channels/oauth/youtube/callback` (add it to the OAuth client) |
| `ADMIN_EMAILS` | Comma-separated emails that become admins on first sign-in |
| `TOKEN_ENCRYPTION_KEY` | Encrypts stored OAuth tokens. `openssl rand -base64 32` |
| `OAUTH_STATE_KEY` | Signs the OAuth state (any long random string) |
| `FRONTEND_URL` | `http://localhost:5173` — where the browser returns after connecting |

### Where files are saved

By default (`STORAGE_TYPE=local`) uploads go to `UPLOAD_DIR` on the server, e.g. `data/uploads/users/{id}/memories/...`.
The folder is never served directly: the app gets signed links to `/api/files/...` that expire after an hour.
Switch to MinIO/SeaweedFS with `STORAGE_TYPE=s3`; file keys are the same, so you can move the folder's contents into the bucket.

## API (Feature 1)

All endpoints need a Keycloak bearer token.

| Method | Path | |
|---|---|---|
| GET / PUT | `/api/me` | Profile (created on first sign-in), display name, language `en`/`am` |
| GET / POST | `/api/trips` | List (with memory counts) / create |
| GET / PUT / DELETE | `/api/trips/{id}` | Deleting a trip keeps its memories |
| GET | `/api/memories?tripId=&page=&size=` | Newest first; by trip in time order |
| POST | `/api/memories` | Create. Send a `clientId` (UUID) from the device; repeating it returns the same memory, so offline sync can retry safely |
| GET / PUT / DELETE | `/api/memories/{id}` | Delete also removes stored files |
| PATCH | `/api/memories/{id}/privacy` | `PRIVATE` · `FAMILY` · `PUBLIC` |
| POST | `/api/memories/{id}/media` | Multipart `file` — photo, video or audio |
| DELETE | `/api/memories/{id}/media/{mediaId}` | |

Media is stored in a private MinIO bucket; responses carry short-lived signed URLs.

## API (Feature 3: books)

| Method | Path | |
|---|---|---|
| GET / POST | `/api/books` | List (with page counts) / create |
| GET / PUT / DELETE | `/api/books/{id}` | The editor autosaves the whole book with `PUT`; delete also removes uploaded photos |
| GET / POST | `/api/books/{id}/photos` | Photos uploaded from the device into the book (multipart `file`, images only) |
| DELETE | `/api/books/{id}/photos/{photoId}` | |

A book's `pages` is a JSON array. Each page has a `layout` (`cover`, `title`, `full-photo`, `photo-text`, `two-photos`, `grid-3`, `story`, `map`), a `background` (`white`, `cream`, `green`, `tibeb`) and `slots`: text, or a photo id for photo boxes (a memory's media id or a book photo id). At most 200 pages per book.

## API (Feature 4: channels)

| Method | Path | |
|---|---|---|
| GET | `/api/channels/platforms` | Platforms to choose from, and which support stats on this server |
| GET / POST | `/api/channels` | The user's channels / add one (`platform`, `name`, `url`). Any number, several per platform |
| PUT / DELETE | `/api/channels/{id}` | Edit / remove (removing also revokes stats access) |
| POST / DELETE | `/api/channels/{id}/connect` | Start OAuth for this channel's stats (YouTube) / stop reading stats |
| GET | `/api/channels/{id}/stats` | Subscribers, views, videos, last 28 days of views, likes, comments, shares |
| GET | `/api/channels/oauth/{platform}/callback` | Public; the platform redirects here, then back to the app |

## API (user management)

| Method | Path | |
|---|---|---|
| GET / PUT | `/api/me` | Includes `role` (`USER` / `ADMIN`) and `status` |
| GET | `/api/admin/summary` | Admins only: users, active in 7 days, admins, suspended, totals |
| GET | `/api/admin/users?query=&page=&size=` | Admins only: search users with their activity |
| PATCH | `/api/admin/users/{id}` | Admins only: `role` and/or `status`. Admins cannot demote or suspend themselves |

Suspended users get `403` on every API call (their data is kept).

## Tests

```bash
cd backend && mvn test
cd frontend && npm test     # includes the Ethiopian calendar conversion
```

### Seeing real channel numbers

The web app starts in demo mode (`VITE_DEMO_MODE` defaults to `true`), where every number is sample data and is labelled as such.
For your real channel:

1. Start the backend with `YOUTUBE_API_KEY` set.
2. Start the frontend with `VITE_DEMO_MODE=false npm run dev`.
3. In Creator studio, add the channel with its link (`youtube.com/@handle`, `/channel/UC…` or `/user/name`) and open **View stats**.

**Connect analytics** (the OAuth client above) adds private daily views and engagement, and only the channel owner can grant it.

### Continue with Google

Visitors land on a welcome page with **Continue with Google**, **Create a free account** and **Sign in with email**. Google sign-in goes through Keycloak, so the backend still receives a normal Keycloak token.

1. In Google Cloud Console → Google Auth Platform → **Clients**, create (or reuse) a **Web application** client and add the redirect URI
   `http://localhost:8180/realms/teguwaz/broker/google/endpoint` (use your Keycloak port and host).
2. Start Keycloak with the client's values: `GOOGLE_CLIENT_ID=… GOOGLE_CLIENT_SECRET=… docker compose up -d keycloak`.
3. Set `VITE_GOOGLE_SIGNIN=true` in `frontend/.env` and restart `npm run dev`.

Keycloak only imports the realm file when the realm does not exist yet. If you already have a `teguwaz` realm, either delete it and restart Keycloak, or add the provider by hand: **Identity providers → Google**, paste the client ID and secret, and turn on **Trust email**.

### Offline and Wi-Fi-only uploads

Teguwaz is a Progressive Web App: in a production build (`npm run build`) a service worker caches the app and your last-seen memories, so it opens without a connection and can be installed on a phone's home screen.

- New memories and photo imports made offline are kept on the device (IndexedDB outbox) and upload by themselves when the connection is back. Creating a memory is idempotent (`clientId`), so retries never duplicate.
- **Account → Uploads & data**: *Only on Wi-Fi* holds uploads on mobile data (Android Chrome reports the connection type; other browsers upload anyway), and *Data saver* shrinks photos to 2048 px before upload, which also strips the photo's GPS data from the uploaded file.
- Signing out clears cached data from the device and warns if memories have not uploaded yet.

### Privacy controls

- **Account → Privacy & your data**: default visibility for new memories, **Download all my data** (one JSON file with photo download links), and **Delete my account** (type DELETE to confirm).
- Deleting removes files from storage, revokes channel connections, and deletes the user row (which cascades to everything else). To remove the Keycloak sign-in too, give the backend `KEYCLOAK_BACKEND_SECRET` (same value as the `teguwaz-backend` client in Keycloak; `teguwaz-backend-dev-secret` locally) and `KEYCLOAK_URL`.
- Public pages: `/privacy` and `/terms`. Set `VITE_OPERATOR_NAME` and `VITE_CONTACT_EMAIL` in `frontend/.env`. Google needs the privacy policy URL for the OAuth consent screen. Have the text reviewed before launch.

### Printed book orders (Chapa: telebirr, CBE Birr, M-Pesa, bank, card)

In the book editor, **Download PDF** opens the print window at real paper size (choose *Save as PDF*), and **Order book** takes copies, delivery (pickup, Addis Ababa or another city) and a phone number, shows the price in birr, and sends the traveler to Chapa's checkout. Chapa covers telebirr, so there is no separate telebirr integration.

1. Create an account at dashboard.chapa.co and copy the **secret key** (`CHASECK_TEST-…` for test mode).
2. Start the backend with `CHAPA_SECRET_KEY=…` and `BACKEND_PUBLIC_URL=` the backend's public address (Chapa calls `<url>/api/orders/chapa/callback`; locally it cannot reach you, but returning to the order page also confirms payment).
3. Set real prices under `teguwaz.printing` in `application.yml` (base price per size, extra pages, finish, delivery fees) and `PRINT_PICKUP_ADDRESS`.

An order is marked paid only after the backend verifies the transaction with Chapa (`/v1/transaction/verify`), never from the browser or the callback alone. Each order keeps a snapshot of the pages as ordered. Admins get **Print orders**: open the print file, then move orders through Printing → On the way → Delivered, or cancel (refunds are done in the Chapa dashboard).

### Shared trips

Open a trip in Memories and press **Share trip** to make an invite link: *can add memories* (editor) or *can only look* (viewer). Links work for 14 days, are stored only as a SHA-256 hash, and can be turned off. People join at `/join/<token>` after signing in.

Members see their own memories plus everyone's **Family** and **Public** memories in the trip; **Only me** stays private. Everyone edits only their own memories. Books made from a shared trip can use all members' shared photos. The owner can change roles or remove people; members can leave (their memories stay in their own vault).

### TikTok and Instagram stats

Add the channel in Creator studio, then **Connect stats**: the owner signs in once (read-only) and Teguwaz shows followers, likes, posts and the recent videos or posts with their numbers. Tokens are encrypted with `TOKEN_ENCRYPTION_KEY` and refreshed automatically (TikTok daily, Instagram's 60-day token a week before it ends).

| Platform | Server settings | Redirect URI to register | Approval |
|---|---|---|---|
| TikTok | `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET` | `<backend>/api/channels/oauth/tiktok/callback` | App with Login Kit + Display API (`user.info.basic`, `user.info.profile`, `user.info.stats`, `video.list`). Sandbox test users until TikTok approves it. |
| Instagram | `INSTAGRAM_APP_ID`, `INSTAGRAM_APP_SECRET` | `<backend>/api/channels/oauth/instagram/callback` | Meta app, *Instagram API with Instagram login* (`instagram_business_basic`, `instagram_business_manage_insights`). Business or Creator accounts only; app testers work at once, others need Meta's app review. |

Instagram does not report views without insights, so its engagement is likes and comments per post as a share of followers; the app says so next to the number.

### Book types

Eleven types, grouped in the Book studio. Each one sets its size, cover and page colour, and **Create & auto-fill** builds a different first draft:

| Group | Type | First draft |
|---|---|---|
| For a trip | Classic photo book, Travel journal, Coverage atlas | A page per memory, map page, closing note |
| | Pocket mini | One photo per page |
| For life moments | Family album, Wedding & honeymoon, Pilgrimage book | Own cover line, page colour and closing page |
| | Kids' travel diary | Adds a fill-in "travel passport" page and a "my favourite part" page |
| Gifts and keepsakes | My year of travel | A chapter page for each Ethiopian month that has memories |
| | Wall calendar | 13 Ethiopian months (incl. Pagume), each with a photo, its Gregorian dates and fixed holidays (Enkutatash, Meskel, Genna, Timket, Adwa, Labour Day, Patriots' Day, Ginbot 20). Fasika and the Eid holidays move each year, so you add them by hand. |
| | Custom request | Describe it; the team designs it |
