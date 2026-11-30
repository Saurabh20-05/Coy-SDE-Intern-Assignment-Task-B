# Coy · Discover

A swipe-based **Discover** tab for Coy, built as a standalone app. The tab bar has a blank **Home** placeholder (standing in for Coy's existing experience) and the working **Discover** tab. Matches live inside Discover.

**Stack:** React (Vite, mobile-first) · Node.js + Express · MongoDB (Mongoose) · framer-motion for card gestures.

> The UI styling is an unofficial recreation inspired by Coy, made for this assignment. It does not use Coy's official logo files or other assets.

<!-- Add screenshots here, e.g. ![Discover](docs/discover.png) -->

**Here's a quick preview of the Discover experience:**
 
<img width="585" height="898" alt="AnimationCOYREADME" src="https://github.com/user-attachments/assets/da7486dc-e32c-4d4d-90ef-10a31a00a825" />


## Features

**Profiles**
- 31 seeded Delhi-NCR college students: name, age, college, course and year, short bio, interests, and an illustrated avatar (DiceBear, no real people).
- 10 of them have already liked the logged-in user, so matches can happen in a demo.

**Swipe experience**
- One card at a time (the next card peeks from behind). Drag right to like and left to pass on touch or mouse. The ♥ and ✕ buttons and the ← / → keys do the same.
- The card is thrown off the screen in one continuous spring motion. A released drag keeps the speed of your flick, and a short drag springs back.
- Feedback on every swipe:
  - a "like" or "nope" stamp and a pink/lilac wash that grow as you drag;
  - a "♥ Liked …" or "✕ Passed on …" confirmation pill after the swipe;
  - a short vibration on phones.
- A swiped profile never comes back, even after a reload. When the stack is empty there is an "all caught up" screen.
- Swipes are optimistic: if saving fails, the card comes back with an error message.

**Matching**
- A match happens only when both users have liked each other, and it opens the **"It's a match!"** screen.
- The **Matches** view lists all mutual matches, newest first.
- **Likes stay private until mutual** (see below).

## Run it

Requires Node 18.11+ and a MongoDB database, either local or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

```bash
git clone https://github.com/Saurabh20-05/Coy-SDE-Intern-Assignment-Task-B
cd Coy-SDE-Intern-Assignment-Task-B

# 1. install root, server and client dependencies
npm run install:all

# 2. create the server config, then set MONGODB_URI inside it
cp server/.env.example server/.env

# 3. start the API (:5000) and the web app (:5173)
npm run dev
```

Open http://localhost:5173.

```bash
# server/.env
MONGODB_URI=mongodb://127.0.0.1:27017/coy-discover
# or use your Atlas connection string instead
PORT=5000
```

The API seeds the database on first start (1 logged-in user plus 31 profiles) if it is empty.
`npm run seed` wipes the database and seeds it again. The empty state also has a **Reset demo data** button that clears your own swipes and matches so you can demo again (disabled when `NODE_ENV=production`).

## API

| Endpoint | Description |
| --- | --- |
| `GET /feed` | Profiles the user has not swiped on yet, in random order. Returns `{ profiles }`. |
| `POST /swipe` | Body `{ profileId, direction: "like" \| "pass" }`. Records the swipe and returns `{ recorded, match, profile? }`. `profile` is only included when `match` is `true`. |
| `GET /matches` | Mutual matches only. Returns `{ matches: [{ id, matchedAt, profile }] }`. |
| `GET /me` | The logged-in user's name and photo (used on the match screen). |
| `POST /reset` | Demo helper: clears the user's own swipes and matches. |

Every route also works under the `/api` prefix, which is what the Vite dev server proxies. Invalid input returns `400`, and an unknown profile returns `404`.

**Collections**
- `users`: profile data, plus `isMe` for the single logged-in user.
- `swipes`: `{ from, to, direction }`, with a unique index on `(from, to)`.
- `matches`: `{ key, users }`, with a unique `key` for each pair.

Swipes and matches are stored in MongoDB, so they persist across page reloads.

## How the core promise is protected

Likes stay hidden until both people have liked each other.

- A seeded "likes you" is stored as an ordinary swipe from that profile to the user. No endpoint exposes it.
- `GET /feed` returns an explicit list of public profile fields and nothing else, and it is shuffled so the order can't hint at who liked you.
- `POST /swipe` returns `match: false` for every like that isn't mutual, so a response never reveals the other side's decision.
- A match is created only when the user likes someone who has already liked them back.

**Swiping is final.** `/feed` excludes everyone the user has swiped on, and the unique `(from, to)` index makes a repeated swipe a no-op, even when two requests arrive at the same time.

## Project layout

```text
├── server/
│   └── src/
│       ├── index.js              # Server entry point and middleware setup
│       ├── routes.js             # API routes for profiles, swipes, and matches
│       ├── models.js             # Database schemas and data models
│       └── seed.js               # Script to populate sample profile data
└── client/
    └── src/
        ├── App.jsx               # Main application component and state
        ├── api.js                # Frontend API request helpers
        ├── styles.css            # Global styles and layout rules
        └── components/
            ├── Discover.jsx      # Main discovery feed and card stack
            ├── SwipeCard.jsx     # Interactive swipeable profile card
            ├── MatchModal.jsx    # Notification modal for mutual matches
            └── Matches.jsx       # List view of matched profiles
```

## Demo tips

- 10 profiles have already liked you. Swipe right on everyone (or use ♥ / →) and you'll get 10 matches.
- Reload any time: swipes and matches persist.
- When the stack is empty, **Reset demo data** lets you start over.

## Notes and trade-offs

- One logged-in user and no auth, as specified. The user is the record with `isMe: true`.
- `/feed` returns all unseen profiles in one response, which is fine for 31 profiles. With more data I'd paginate.
- The UI saves swipes optimistically, and the server is the source of truth.
- Avatars load from DiceBear's CDN. In production I'd host them myself.

## Troubleshooting

- **`ECONNREFUSED 127.0.0.1:27017`**: MongoDB isn't running locally. Start it, or use an Atlas connection string.
- **`querySrv ECONNREFUSED` with Atlas**: some networks block SRV lookups. The server already points Node at public DNS servers (see `dns.setServers` in `server/src/index.js` and `seed.js`). If it still fails, use Atlas's non-SRV connection string (choose Node.js 2.2.12 or later under Connect, then Drivers).
- **`bad auth`**: check the Atlas database user and password. Special characters in the password must be URL-encoded.
- **`ERESOLVE` when installing the client**: run `npm install --legacy-peer-deps` inside `client/`.
- **Avatars not showing**: they load from `api.dicebear.com`, so an internet connection is needed.
