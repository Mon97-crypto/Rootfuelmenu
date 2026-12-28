# Root Fuel menu

The café's menu at `/` and an admin page at `/admin`, where the owner changes the order number, prices, items and photos.

## Put it on Vercel

1. Import this folder as a project (from GitHub, or run `npx vercel` inside it). No build settings are needed.
2. In the project, open **Storage**, create a **Blob** store with **Public** access and connect it to the project.
3. In **Settings > Environment Variables**, add `ADMIN_PASSWORD` with a long password (10 characters or more).
4. Redeploy, open `/admin` and log in.

Changing `ADMIN_PASSWORD` and redeploying logs everyone out.

## Run it on your computer

`npm install`, then `npm run dev`. The admin password is `local-password`, and changes are saved in `.local-store`.
`npm test` runs the checks.

## Print and QR

`/admin` makes the A4 and A3 PDFs and the QR code in the browser from the saved menu (`public/print.js`). The QR uses the project's main Vercel domain, so set the final domain before printing.

## How it works

- `lib/default-menu.js` is the starting menu. After the first save in `/admin`, the saved menu is used instead, so edit there, not in the file.
- Each save is a new file in the Blob store (`menu/00000001.json`, ...). The last 30 are kept.
- The public menu is cached for up to 10 minutes and the cache is cleared on every save.
