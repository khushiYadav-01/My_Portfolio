# Khushi Yadav — AI Engineer Portfolio ...

A personal portfolio built with **React + Vite** and **Vercel serverless functions**. Projects are served by an API from a single JSON file, so new work can be added without touching any component code.

**Live demo:** _add your Vercel link here_

![Portfolio home page](docs/screenshots/hero.png)

---

## 📸 Screenshots

### Projects

![Projects shown as case studies](docs/screenshots/projects.png)

![Interactive 3D toolkit with one project selected](docs/screenshots/toolkit.png)

![Work experience section](docs/screenshots/experience.png)

### Expertise and About

| Expertise | About |
| --- | --- |
| ![Expertise section](docs/screenshots/expertise.png) | ![About section with the loss-curve timeline](docs/screenshots/about.png) |

### Contact and mobile

| Contact | Mobile |
| --- | --- |
| ![Contact section](docs/screenshots/contact.png) | <img src="docs/screenshots/mobile.png" alt="Home page on a phone" width="240"> |

---

## ✨ Features

- Responsive, animated single-page design (navy and pink theme, scroll reveals)
- ID card that swings on a lanyard in the hero (with a pause button): drag it to swing it, click it to flip to contact links and a LinkedIn QR code
- 3D desk above the case studies (three.js): drag to turn it, pick a project to run on the monitor, and a small robot that follows the cursor
- Interactive 3D toolkit: pick a project to light up its tools, or a tool to see where it was used
- Dotted 3D globe above the contact form that reacts when a message is sent
- Work experience timeline (edit `JOBS` in `src/components/Experience.jsx`)
- Respects the system "reduce motion" setting, except for the ID card, which swings until it is paused; the 3D desk has its own play/pause button
- Projects shown as case studies with visuals, metrics and highlights, served from `/api/projects`
- "About" section with an animated training-loss-curve timeline
- Contact form that emails messages to you through [Resend](https://resend.com) (`/api/contact`), with validation and a spam honeypot

---

## 📁 Structure

```text
khushi-portfolio/frontend/      ← the whole app (this is Vercel's Root Directory)
├── api/                        ← serverless functions (one file = one route)
│   ├── projects.js             GET /api/projects
│   ├── contact.js              POST /api/contact
│   └── _lib/http.js            shared helpers (not a route)
├── data/projects.json          ← edit this to add or change projects
├── public/                     ← images and files served as-is
├── src/                        ← React components and styles
├── vercel.json
└── .env.example
```

---

## 🖥️ Run locally

```powershell
cd khushi-portfolio/frontend
npm install
npm run dev
```

Open http://localhost:5173. The dev server runs the `api/` functions itself, so no separate backend is needed. Without a `RESEND_API_KEY`, contact-form messages are printed in the terminal instead of emailed.

---

## 🚀 Deploy to Vercel

1. Push this repository to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import `My_Portfolio`.
3. Set **Root Directory** to `khushi-portfolio/frontend`. Vercel detects Vite automatically.
4. Under **Environment Variables**, add:
   - `RESEND_API_KEY`: create one at https://resend.com/api-keys (free tier).
   - `CONTACT_TO_EMAIL` (optional): where messages go. Defaults to the address in `api/contact.js`.
5. Click **Deploy**. Every later `git push` redeploys automatically.

> With Resend's free tier and the default `onboarding@resend.dev` sender, emails can only go to the address you signed up to Resend with, so sign up with the same email you want messages delivered to.

---

## ✏️ Adding a project

Add an entry to `khushi-portfolio/frontend/data/projects.json` and push. Supported fields:
`title`, `categoryLabel`, `status`, `tagline`, `description`, `highlights[]`, `metrics[{value,label}]`, `stack[]`, `link`, and either `image` (a file in `public/`) or `visual` (`"faculty"` / `"typesetter"` illustrated mock-ups).
