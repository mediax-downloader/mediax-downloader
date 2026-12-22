# MediaX Downloader — starter

## Project structure
- `client/` React + Vite frontend
- `server/` Node.js + Express backend

## Run on Android
1. Install Acode and Termux from a trusted source.
2. Extract this ZIP into a folder you can access from Acode.
3. Open Termux and allow storage access with `termux-setup-storage`.
4. Install Node.js in Termux: `pkg update && pkg install nodejs-lts`
5. `cd` into this project folder. If extracted under shared storage, it may be under `~/storage/shared/Download/mediax-downloader`.
6. Run `npm install`
7. Run `npm --prefix client install && npm --prefix server install`
8. Run `npm run dev`
9. Open `http://localhost:5173` in your Android browser.

Edit files in Acode; keep the Termux server running while previewing.

## Legal / platform note
This starter intentionally does not download content. Build integrations only for content the user owns or is authorized to save, using official APIs or permitted platform mechanisms. Do not bypass login, access controls, DRM, or platform restrictions. Some platforms do not provide a general-purpose download API.

## Next step
Connect the frontend form to `/api/validate-link`, then decide platform-by-platform which official, permission-based flows are actually available.
