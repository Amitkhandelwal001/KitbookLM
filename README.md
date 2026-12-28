<div align="center">

# KitbookLM

**Upload your study material. Get notes, flashcards and answers.**

[**Live site**](https://kitbooklm.onrender.com) · [Features](#features) · [Run it locally](#run-it-locally) · [Deploy](#deploy-to-render)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React 19](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![OpenAI](https://img.shields.io/badge/GPT--4o_mini-412991?logoColor=white)

<img src="docs/images/home.webp" alt="KitbookLM home page with a sign up form next to the introduction" width="100%">

</div>

KitbookLM is a full-stack study app. It reads your PDFs and documents, writes structured notes and makes flashcards from them. The same account also has an AI chat, video highlights, search by meaning, a whiteboard and a study calendar. It works on phones, tablets and computers.

> The live site runs on a free server that sleeps when nobody uses it. The first visit after a break can take about a minute.

## Features

| | What you can do |
|---|---|
| **Uploads** | Keep PDF, DOCX, TXT, Markdown, CSV and image files in one library. If a file has no readable text, the app says so straight away. |
| **Study notes** | Pick the sections you want, such as a summary, key points, examples, interview questions or a cheat sheet, and get them written from your own file. |
| **Flashcards** | Get 10 question and answer cards from a document and flip through them. |
| **AI chat** | Ask anything. Conversations are saved, and answers come with formatted lists and code. |
| **Video highlights** | Paste a YouTube link and get 5 to 10 key moments with timestamps you can jump to. |
| **Explore** | Search all your documents by meaning, or see them on an interactive graph. |
| **Whiteboard** | Draw shapes, arrows and text, add pictures, save boards and export them as PNG or SVG. |
| **Calendar** | Plan your study month with colour-coded activities. |
| **Accounts** | Sign up with Google or with an email and password. |

<table>
  <tr>
    <td width="50%"><img src="docs/images/dashboard.webp" alt="Dashboard with all the tools"><br><sub>Dashboard</sub></td>
    <td width="50%"><img src="frontend/src/assets/landing/notes.webp" alt="Study notes with a summary, key points and a table"><br><sub>Notes written from a PDF</sub></td>
  </tr>
  <tr>
    <td><img src="frontend/src/assets/landing/chat.webp" alt="AI chat with saved conversations"><br><sub>AI chat</sub></td>
    <td><img src="frontend/src/assets/landing/whiteboard.webp" alt="Whiteboard with a hand-drawn diagram"><br><sub>Whiteboard</sub></td>
  </tr>
</table>

### Limits for each account

| | |
|---|---|
| AI chat | 50 messages a day |
| Video highlights | 10 videos a day |
| Notes and flashcards | No daily limit |
| Files | Up to 10 MB each, 100 MB in total |

Daily limits start again at midnight, India time. Change them in [`aiLimits.ts`](backend/src/constants/aiLimits.ts).

## How it works

```mermaid
flowchart LR
    U[Upload] --> T[Read the text]
    U --> C[(Cloudinary<br>original file)]
    T --> P[Split into passages]
    P --> E[Embeddings<br>text-embedding-3-small]
    E --> Q[(Qdrant<br>vectors)]
    Q --> S[Search by meaning]
    Q --> G[GPT-4o mini]
    G --> N[Notes and flashcards]
    N --> D[(PostgreSQL)]
```

1. The backend takes the text out of an uploaded file and splits it into overlapping passages of about 1,000 characters.
2. Each passage becomes a vector and is stored in Qdrant, so a search matches meaning and not only words.
3. When you ask for notes, GPT-4o mini writes them from the passages of the file you picked.

On the live site, one Node.js server handles the API and serves the built frontend, so the whole app is on a single URL.

## Tech stack

| Part | Built with |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router 7, GSAP, Excalidraw |
| Backend | Node.js, Express 5, TypeScript, Prisma, Better Auth, Zod |
| Data | PostgreSQL (Neon), Qdrant, Cloudinary |
| AI | OpenAI GPT-4o mini and text-embedding-3-small |
| Hosting | Render |

## Run it locally

You need Node.js 20.19+ or 22.12+, and accounts at [Neon](https://neon.tech) (or any PostgreSQL database), [Qdrant Cloud](https://cloud.qdrant.io), [Cloudinary](https://cloudinary.com) and [OpenAI](https://platform.openai.com). All of them except OpenAI have a free plan.

**1. Get the code**

```bash
git clone https://github.com/Amitkhandelwal001/KitbookLM.git
cd KitbookLM
```

**2. Create `backend/.env`**

```env
PORT=5001
DATABASE_URL="postgresql://..."
BETTER_AUTH_SECRET="..."
OPENAI_API_KEY="..."
QDRANT_URL="https://..."
QDRANT_API_KEY="..."
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."

# Optional, for "Continue with Google"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
```

Keep `PORT=5001`, because the frontend expects the backend there. Make a value for `BETTER_AUTH_SECRET` with `openssl rand -base64 32`.

**3. Start the backend**

```bash
cd backend
npm install
npx prisma db push   # creates the database tables
npm run dev
```

**4. Start the frontend** in a second terminal

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Google login

Create a **Web application** client in [Google Auth Platform](https://console.developers.google.com/auth/clients), put its ID and secret in `backend/.env`, and add these redirect URIs:

```
http://localhost:5001/api/auth/callback/google
https://<your-app>.onrender.com/api/auth/callback/google
```

Without these keys everything else still works, and people sign up with an email and password.

## Deploy to Render

[`render.yaml`](render.yaml) holds the whole setup.

1. Push the code to GitHub.
2. On [Render](https://render.com), choose **New > Blueprint** and pick the repository.
3. Fill in the values it asks for, the same ones as in `backend/.env` but **without the quotes**. Render creates `BETTER_AUTH_SECRET` for you.
4. Add your live address to the redirect URIs of the Google client, as shown above.

After that, every push to `main` goes live by itself. If you use your own domain, also set `BETTER_AUTH_URL` to it, for example `https://app.example.com`.

To try the live build on your computer first:

```bash
npm --prefix frontend run build && npm --prefix backend run build
cd backend && NODE_ENV=production npm start
```

Then open [http://localhost:5001](http://localhost:5001).

## Project structure

```
KitbookLM/
├── backend/
│   ├── prisma/schema.prisma    Database tables
│   └── src/
│       ├── config/             Login, Cloudinary and Qdrant setup
│       ├── constants/          Daily limits and upload rules
│       ├── routes/             API addresses
│       ├── middleware/         Login check, daily limits, uploads, errors
│       ├── controllers/        Handle each request
│       └── services/           Notes, videos, search and file reading
├── frontend/
│   └── src/
│       ├── features/           One folder per page: chatbot, study, uploads and so on
│       ├── components/         Shared parts of the interface
│       ├── layouts/            Sidebar, header and page animations
│       └── lib/                API and login clients
├── docs/images/                Screenshots for this file
└── render.yaml                 Hosting setup
```

## Security

- Passwords are hashed with bcrypt, and sessions live in HttpOnly cookies.
- Login is limited to 3 tries every 10 seconds for each visitor.
- A Google login is never joined to an existing password account until the password has been entered once.
- The server checks the type and size of every upload, and files open through links that expire after five minutes.
- Every document, note, chat and board can only be opened by the account that owns it.

## Good to know

- Scanned or handwritten pages can be stored and viewed, but notes and search need a file with real text in it.
- Video highlights only work for YouTube videos that have captions.
- Notes and answers are written by an AI. Check important facts against the original.
