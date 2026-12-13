# Learning guide: AIAC Asia Pacific Vis Pre-Moot portal

This file is for Sagar, who is learning full-stack development. It explains this project in plain English. You do not need to memorise every file. Read this once, then run the app and click around.

## What this app does

This is a practice website for the **AIAC Asia Pacific Vis Pre-Moot 2027**, a practice competition (a “pre-moot”) for law students. AIAC is the Asian International Arbitration Centre. The site is a **portal**: one website with public pages and private areas for different jobs.

A visitor can look at:

- the **home** page
- **registration** (a university team or an arbitrator can fill in a form)
- the case problem and notices
- a contact page

After signing in, each job sees its own area:

- a **university team** sees its schedule, documents, and messages
- an **arbitrator** (a judge for a practice hearing) sees assigned hearings and a scoresheet
- a **Zoom manager** sees the hearing rooms and the video-call links
- an **admin** (the organising committee) sees the controls for teams, the schedule, scores, and documents

The people, email addresses, and phone numbers in the starter data are **fake on purpose**. Names look like “Alex Example”. Emails end in `@example.com`. Phone numbers use the `555` style, such as `+1 555-010-1001`. Organisation names such as AIAC and the universities stay, because those are institutions, not a private person’s contact details.

Nothing in this copy is published on the internet. It runs only on your computer until you choose to host it later.

## How the folders fit together

Think of the project as two halves that talk to each other: the **pages people see** and a small **server** that answers sign-in and the AI helper.

### `src/` — the pages

This is the React app. React is a library for building the screens in the browser.

- `src/main.tsx` is the front door. It starts the app and puts it on the page.
- `src/App.tsx` is the switchboard. It decides whether you are looking at Home, Registration, or a portal, and it keeps the lists of teams and hearings.
- `src/tournamentData.ts` is the **starter pack**: sample teams, arbitrators, hearings, notices, and scores. The app copies this into the browser the first time you open it.
- `src/types.ts` describes the shape of that data (what fields a team has, what fields an arbitrator has). TypeScript uses this to catch mistakes, such as forgetting an email field.
- `src/components/` holds the screens and the smaller pieces they are built from. For example, `HomePage.tsx` is the home screen, `RegistrationPage.tsx` is the registration form, and `Navbar.tsx` is the bar at the top.
- `src/components/portals/` holds the signed-in areas: `TeamPortal.tsx`, `ArbitratorPortal.tsx`, and `ZoomManagerPortal.tsx`. The admin screens live in `src/components/admin/`.
- `src/components/PortalAuthGate.tsx` is the sign-in box that appears before a portal will open.
- `src/services/` holds helper code that is not a screen by itself. Examples: `authClient.ts` talks to the sign-in server, `documentGenerator.ts` builds letters and invoices, `platformConfig.ts` loads and saves site settings, and `spreadsheetService.ts` imports and exports the schedule as a spreadsheet.

### `server.ts` and `server/` — the small server

A **server** is a program that stays running and answers requests from the browser.

- `server.ts` starts that program. While you are developing, it also serves the React pages. It has two main web addresses of its own:
  - `/api/auth/...` for sign-in
  - `/api/admin-assistant` for the admin AI helper
- `server/authEngine.ts` is the sign-in system: who is allowed in, the testing passwords, and the “claim admin” step.

The browser (the pages in `src/`) and this server are separate programs that send messages to each other. Those messages are often called an **API** (application programming interface): a list of addresses the browser can call, such as “please sign me in”.

### Other files you will see

- `package.json` lists the libraries this project needs, and the commands `npm run dev`, `npm run build`, and `npm run lint`.
- `package-lock.json` pins the exact library versions that `npm install` should download, so a later install matches this one.
- `.env.example` is a **template** for settings such as an AI key. Copy it to a file named `.env` on your own computer if you need those settings. Never put a real `.env` into git. The `.gitignore` file already tells git to ignore `.env`, `node_modules`, and `dist`.
- `cursor-grok-handoff/` and `.cursor/rules/` are notes about a later, bigger plan (a shared database, hosting, and so on). You do not need them to run the app today.
- `public/` holds files the browser can load directly, such as the logo.

## What happens when you run the npm commands

**npm** is the tool that comes with Node.js. Node.js is the program that runs JavaScript outside the browser, which is how the server runs.

### `npm install`

Reads `package.json` and `package-lock.json`, then downloads the libraries into a folder called `node_modules`. That folder is large and is **not** saved in git. If you clone the project on a new computer, you run `npm install` again.

### `npm run dev`

Starts the app for learning. It runs `server.ts`, which shows the website and answers the sign-in API. Leave this terminal window open. Open a browser at `http://localhost:3000`. **Localhost** means “this computer”, and **3000** is the door number (the port) the server is listening on.

### `npm run build`

Makes a finished copy of the website in a folder called `dist`. That copy is what a hosting company would serve later. This learning step does not upload `dist` anywhere. `dist` is also ignored by git.

### `npm run lint`

Checks the TypeScript for mistakes (wrong types, missing fields) without building the site and without changing any files. If it prints errors, the code has a problem to fix. If it finishes quietly, the check passed.

## Where the data lives today

There are two separate stores, and **neither one is a real shared database**.

### Tournament lists live in the browser

Teams, arbitrators, hearings, notices, scores, Zoom rooms, and document settings are saved with **localStorage**. That is a small cupboard inside one browser, on one computer, for this one website. `src/App.tsx` and `src/services/platformConfig.ts` read and write it.

The first time the cupboard is empty, the app fills it from `src/tournamentData.ts` (and from the default settings in `src/services/platformConfig.ts` and `src/services/documentGenerator.ts`). After that, edits stay in that browser. Another person on another computer does not see them. Clearing the browser’s site data, or opening a different browser, brings back the starter pack.

### Accounts live in the server’s memory

Usernames, password checks, and sign-in sessions are kept in memory inside `server/authEngine.ts` while `npm run dev` is running. They are not written to a file. Stop the server and the accounts disappear. The next start creates fresh testing accounts.

A **real database** would be a program whose job is to store this data safely, for many people, and to keep it after a restart. This project does not have one yet. The notes in `cursor-grok-handoff/` describe adding one later. For now, the site is a working demo on your machine.

## How to run it on your computer

1. Install **Node.js 22** (or a newer 22.x) from [https://nodejs.org](https://nodejs.org). The installer includes npm. This project was checked with Node.js 22.
2. Download this project and open a terminal in the project folder (the folder that contains `package.json`).
3. Run:

   ```bash
   npm install
   ```

4. You do not need a real API key to look around. If you want a local settings file, copy the template and leave the secrets empty:

   ```bash
   cp .env.example .env
   ```

   Do not invent or paste a real key unless you are ready to learn how secrets work. Do not commit `.env`.

5. Start the app:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).
7. Click **Home** and **Registration** in the top bar.
8. Open **Portals**, pick University Team, Arbitrator, Zoom Manager, or Admin. While Testing Mode is on, the sign-in box fills in a demo account. Click the sign-in button to open that portal.
9. Stop the server with `Ctrl+C` in the terminal.

Useful checks after you change code:

```bash
npm run lint
npm run build
```

## Known issues before real users

Do not put this copy on the public internet yet. The items below are written down on purpose. They are **not fixed** in this version.

### Testing Mode is on, and it shows working passwords

In `server/authEngine.ts`, testing mode starts **on**. It stays on until you set a value called `ADMIN_PASSCODE` in the environment (the `.env` file).

While it is on, this address returns working demo passwords:

`http://localhost:3000/api/auth/test-profiles`

Anyone who can open that address can sign in as the demo admin, a team, an arbitrator, or a Zoom manager. The sign-in screen also shows those accounts as buttons. That is handy for learning. It is not safe for a real competition. Turn testing mode off before real people use the site.

### Anyone can claim the admin account on a fresh server

If testing mode is off and `ADMIN_PASSCODE` is still empty, the admin password has not been chosen yet. The first person who sends a request to:

`POST /api/auth/claim-admin`

can pick the email and password and become the Primary Administrator. The server does not check that the person is you. That is a **first-run takeover**: whoever arrives first owns the admin account. The sign-in page also offers this “claim” step in that situation. Lock this down before the site is public.

### Accounts exist only in memory

Passwords and sessions live in the server’s memory, not in a database. Restarting `npm run dev` wipes them. A second copy of the server would not share them. Real users need accounts that survive a restart and that you can reset safely.

### The AI helper does not check who is calling

`POST /api/admin-assistant` in `server.ts` answers questions for the admin AI helper. It does **not** check that the caller is signed in as an admin. Anyone who can reach the server can send a question. If you later put a real `GEMINI_API_KEY` in `.env`, those calls can use that key. Leave the key empty while you are learning. The page still works: without a key, the server uses built-in rule answers instead of calling Google.

### The spreadsheet library has known security holes

Schedule import and export uses a library named `xlsx`, pinned at version `0.18.5` in `package.json`. Researchers have published two problems in older versions of this library:

- **Prototype pollution** (advisory GHSA-4r6h-8v6p-xvw6): a crafted spreadsheet can change internal values in the program in a way the author did not intend.
- **ReDoS** (advisory GHSA-5pgg-2g8v-p4x9): a crafted spreadsheet can make the program spend a very long time on one pattern match, so the server stalls. ReDoS means “regular-expression denial of service”.

`npm audit` reports the `xlsx` issue as high severity. Do not import spreadsheets from strangers on this copy. Replacing or upgrading that library is a later fix, not part of this first step.
