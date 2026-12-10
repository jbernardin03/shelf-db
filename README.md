# Shelf

A reading list tracker. Search for books (Open Library API), save them to a personal list, set a reading status, and keep notes.

**Live app:** https://shelf-db.onrender.com/

**Target users:** students and casual readers who want one simple place to track what they read.

## Tech stack
- Backend: Node.js + Express (routes / controllers / models)
- Frontend: vanilla JavaScript, static pages served by Express, using `fetch`
- Database: PostgreSQL (`pg`)
- Authentication: bcrypt password hashing + JWT stored in an httpOnly cookie
- External API: Open Library Search API
- Hosting: Render (web service + PostgreSQL)

## API routes
| Method | Route | Description | Success |
|---|---|---|---|
| POST | /api/auth/register | Create account | 201 |
| POST | /api/auth/login | Log in | 200 |
| POST | /api/auth/logout | Log out | 200 |
| GET | /api/auth/me | Current user | 200 |
| GET | /api/search?q= | Search Open Library | 200 |
| GET | /api/books | List my books | 200 |
| POST | /api/books | Add a book | 201 |
| PUT | /api/books/:id | Update status or notes | 200 |
| DELETE | /api/books/:id | Remove a book | 204 |

Errors return JSON `{ "error": "message" }` with 400, 401, 404, 409, 502, or 500.

## Setup (local)
1. Install Node 18+ and PostgreSQL.
2. Create a database: `createdb shelf`
3. `npm install`
4. Copy `.env.example` to `.env` and fill in `DATABASE_URL` and `JWT_SECRET`.
5. `npm run dev`, then open http://localhost:3000

The tables are created automatically on startup from `schema.sql`.

## Reflection

### Design Choices
I used vanilla JavaScript on the frontend because the app has one page and a few interactions, so a framework would add build steps without adding value. Express serves both the API and the static files, so there is one deployment. The backend is split into routes, controllers, and models so each file has one job: routes map URLs, controllers handle requests and validation, and models hold the SQL. The database has two tables: `users` and `books`, where each book belongs to a user through a foreign key, so every query is scoped by `user_id`. I chose Open Library because it needs no API key.

### Challenges
EDIT THIS: write about a real problem you hit. Ideas: getting cookies to work after deploying (secure cookies and `trust proxy`), connecting to the Render database with SSL, or making sure users can only edit their own books.

### Learning Outcomes
I learned how a request travels from the browser through a route and controller to the database and back, how password hashing and token-based sessions work, how to call a third-party API from the server, and how environment variables keep secrets out of the repository.

### Future Work
Pagination for large lists, star ratings, filtering by status, password reset, and automated tests for the API routes.
