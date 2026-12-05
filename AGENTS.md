# ShopLedger project notes

## Project overview

ShopLedger is a small CommonJS Node.js and Express application for shop billing, inventory, customer credit (khata), and reports. The browser interface is served from `public/`. API routes are mounted under `/api` in `server.js`.

## Running the app

- Install dependencies with `npm install` when needed.
- Start the app with `npm start`; it listens on port 3000 unless `PORT` is set.
- `npm test` is currently a placeholder that intentionally exits with an error; do not treat it as a working test suite.

## Code map

- `server.js`: Express setup, static UI, and route mounting.
- `routes/`: HTTP handlers for products, orders, customers, and reports.
- `lib/`: business logic for orders, pricing, tax, inventory, ledgers, invoices, dates, coupons, persistence, and reports.
- `public/`: client HTML, JavaScript, and CSS.
- `data/db.json`: file-backed application data and seed data. `lib/store.js` reads and writes this file synchronously.
- `config.js`: port, shop details, tax slabs, inventory defaults, and legacy coupon configuration.

## Change guidance

- Keep business rules in the relevant `lib/` module; route handlers should validate the request, call the business logic, and format the response.
- Preserve compatibility with the existing CommonJS style and the project's installed Express 4 dependencies unless a change specifically calls for migration.
- Treat `data/db.json` as live application state. Do not overwrite or reset its contents as part of routine code changes. If changing its schema, preserve existing records and update `lib/store.js` normalization as appropriate.
- Keep API behavior and the UI in sync when changing request or response shapes.
- Do not put real secrets in `config.js`; use environment variables for sensitive configuration.
- There is no configured automated test suite. For behavior changes, use focused checks that do not mutate the user's `data/db.json`, and state clearly when verification was not run.
