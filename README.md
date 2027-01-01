# New Year 2027 love letter

This React + Vite site keeps `/` as the original letter and lets friends create letters at `/create`. Published letters use `/g/:id`; their private editor is `/edit/:id#TOKEN`. Every route is `noindex`.

## Create the Vercel Blob store

1. Import this project into Vercel and open the project’s **Storage** section.
2. Choose **Create Storage → Blob**. Create a **Public** store because published photos, videos, songs, and letters need public URLs. Store only public letter content and uploaded media here; edit tokens are never stored in plaintext.
3. Connect the store to Production, Preview, and Development. Select **Add a read-write token env var** so Vercel adds `BLOB_READ_WRITE_TOKEN` for server functions. Keep this value server-side; do not add a `VITE_` prefix.

## Environment variables

In Vercel **Project Settings → Environment Variables**, set these for the environments you use:

- `BLOB_READ_WRITE_TOKEN` — added by the Blob store connection.
- `LETTER_CREATE_PASSCODE` — the passcode friends enter at `/create`.
- `LETTER_AUTH_SECRET` — a separate random secret used to sign short-lived passcode sessions. Generate one with `openssl rand -base64 48` and keep it private.

Redeploy after changing production environment variables. For local functions, connect the store to Development and run `vercel env pull .env.local`; add the passcode and auth secret to `.env.local` yourself. Never commit `.env.local`.

## Deploy

1. Push the project to the Git provider connected to Vercel, or import the repository in Vercel.
2. Keep the detected framework/build command as Vite / `npm run build` and the output directory as `dist`.
3. Add the environment variables above and connect the Blob store.
4. Deploy. Open `/create` on the deployed domain and share that URL with friends along with the passcode.

The Blob SDK provides direct browser uploads through `/api/upload`, so the video and song bytes do not pass through a Vercel Function. Local Blob upload completion callbacks require a public HTTPS callback URL; use a temporary HTTPS tunnel and set `VERCEL_BLOB_CALLBACK_URL` to its origin when testing uploads locally. Published upload callbacks work on the deployed Vercel URL.

## Editing the original

- Default words and media stay in `src/content/content.js`.
- Story components read content from `ContentContext`; routes can provide a published letter instead of the default.
- The browser editor saves its current draft in local storage on that device. Uploads are still sent to Blob as soon as they are selected.
- Media limits: 8 photos (converted to max-1200px WebP in the browser), 2 MP4 videos up to 30 MB each, and 1 MP3 or M4A song up to 8 MB.
- Each edit creates a new immutable JSON revision. The read endpoint resolves the newest revision with `no-store`, avoiding stale CDN copies. The private edit URL contains the only plaintext edit token; keep it safe.
- Deleting a letter removes all its revision and media blobs.

## Development

```sh
npm install
npm run dev
npm run build
```

To test Vercel functions locally, use `vercel dev` after connecting the Development Blob store. Vercel Blob cannot call a localhost upload-completion URL, so use an HTTPS tunnel for end-to-end local uploads or test the complete upload lifecycle on a Preview deployment.
