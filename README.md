# Western Entertainment (Westent)

Production-ready Next.js App Router project with:

- Tailwind CSS v4 + TypeScript
- LangGraph multi-agent orchestration
- NeonDB (PostgreSQL) + Drizzle ORM
- Admin dashboard for AI workflow operations

## Features

- **Inquiry Agent**: Handles event and celebrity questions.
- **Booking Agent**: Checks pricing and availability from NeonDB.
- **Logistics Agent**: Drafts vendor-ready operational emails.
- **API Endpoint**: `POST /api/agent` for unified orchestration requests.

## Project Structure

- `src/lib/agents`: LangGraph orchestration and agent nodes.
- `src/lib/db`: Drizzle schema, NeonDB client, and booking queries.
- `src/app/api/agent`: API route handlers for AI requests.
- `src/components/dashboard`: Admin UI components.
- `drizzle`: SQL migrations/bootstrap scripts.

## Environment Variables

Copy `.env.example` to `.env.local` and set:

- `DATABASE_URL`
- `OPENAI_API_KEY`

## Local Setup

```bash
npm install
npm run db:push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Example

```bash
curl -X POST http://localhost:3000/api/agent \
  -H "Content-Type: application/json" \
  -d "{\"prompt\":\"Check DJ pricing for a corporate event in Dallas\"}"
```
