# SheCircle

A real-time community platform for women's self-help groups. Members can run their group in one place: chat, polls, loans, chit funds, skill exchange and video meetings.

**Live app:** https://shecircleapp.xyz

## Features

- **Communities:** create a community, search for one, ask to join, and approve or reject join requests. One person can belong to several communities.
- **Chat:** group and private messages with typing indicators, using Socket.IO.
- **Voting:** community polls with an optional end date.
- **Loans:** members request a loan, and the community admin approves it with a due date or rejects it. Loans past their due date are marked overdue.
- **Chit funds:** members join a fund, submit monthly payments for approval, and a winner is drawn each round. Past winners are left out of later draws.
- **Skill exchange:** list your skills, browse others and send requests.
- **Video meetings:** group calls in the browser with WebRTC, using Socket.IO for signalling.
- **Super admin:** platform-level management, including the shared skill list.

## Tech stack

| Part     | Tools                                                        |
| -------- | ------------------------------------------------------------ |
| Frontend | React, Vite, Redux Toolkit, React Router, Tailwind CSS       |
| Backend  | Node.js, Express, Socket.IO, node-cron                       |
| Database | MongoDB with Mongoose                                        |
| Auth     | JWT, bcrypt                                                  |
| Hosting  | Vercel (frontend), Render (backend)                          |
| CI       | GitHub Actions: builds the client and checks the server code |

## Project structure

```text
client/   React app (pages, components, hooks, Redux store)
server/   Express API, one folder per feature (auth, chat, loans, chitfund, ...)
```

Each server feature keeps its own routes, controller, service and model.

## Run locally

You need Node.js 20 or newer and a MongoDB database.

```bash
git clone https://github.com/Salima305/Shecircle.git
cd Shecircle
```

**Server**

```bash
cd server
npm install
cp .env.example .env    # then fill in your own values
npm start
```

**Client**, in a second terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173.

## Environment variables

| File          | Name              | What it is                           |
| ------------- | ----------------- | ------------------------------------ |
| `server/.env` | `MONGO_URI`       | MongoDB connection string            |
|               | `PORT`            | API port, 5000 by default            |
|               | `JWT_SECRET`      | Long random text used to sign logins |
|               | `CLIENT_URL`      | Address of the client, for CORS      |
| `client/.env` | `VITE_API_URL`    | API address, ending in `/api/v1`     |
|               | `VITE_SOCKET_URL` | Socket.IO server address             |

## Hardest problem I solved: chit fund rounds with a cron job

A chit fund runs in monthly rounds, and the app has to notice when a round ends even if nobody is online. I used `node-cron` to run a check once a day at 9:00 server time. It finds active funds whose current round has passed its end date and marks that round as ready to reveal.

The job doesn't pick the winner itself, because a round can end before everyone has paid. The winner is drawn in a separate step, only after every member's payment for that round is marked as paid. Members who have already won are left out of the draw.
