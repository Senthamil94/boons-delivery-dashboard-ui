# Boons delivery console — standalone UI

A static HTML export of the Boons operations console. It keeps the same layout, colors, type, and page structure as the app, and uses mock records where the live app would call an API.

The original application source is not part of this folder and was not changed to produce it.

## Run it

1. Unzip this folder.
2. Open `index.html` in a browser (Chrome, Edge, or Firefox).

No install step and no dev server are required. Pages, styles, scripts, and images are local. The font files load from Google Fonts when you are online. Offline, the pages fall back to the system sans-serif.

If a browser blocks a script when you open the file directly, serve the folder instead:

```bash
npx serve .
```

Then open the address it prints.

## Sign in

The sign-in page checks these preview accounts in the browser only. Nothing is sent to a server.

| Email | Password | Role |
| --- | --- | --- |
| aurosaravanang@gmail.com | Nskh@09061993 | System admin |
| gtestsaravanan@gmail.com | OS$6!v@M=5 | Organization admin |
| vishnuv2193@gmail.com | Nsk@09061993 | Dispatcher |

Each account sees only its own role in the profile menu and cannot switch roles. System admin pages (status board, scheduler, add organization) stay hidden from the other roles.

You can also open `dashboard.html` directly. With no sign-in stored, the preview treats you as a system admin.

## What’s included

- Sign in, register, forgot password, reset password, and two-factor screens
- Dashboard, trips, trip detail, deliveries
- Organizations, drivers, and users, including add and edit screens
- Status board, scheduler, and settings
- Sidebar navigation, organization filter, search, date range, KPI filters, and preview toasts
- `css/app.css` — the app’s compiled styles
- `assets/` — the Boons logo and mark
- `js/mock-data.js` — sample trips, organizations, drivers, users, deliveries, and services
- `js/app.js` — navigation, role visibility, and the preview interactions

## Folder layout

```
index.html              Sign in
dashboard.html          Operations overview
css/app.css             Shared styles
js/mock-data.js         Sample records
js/app.js               Browser interactions
assets/                 Logos
scripts/build.mjs       Regenerates the HTML from the mock data
```
