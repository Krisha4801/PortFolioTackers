# Portfolio Tracker 2

Portfolio Tracker 2 is an extension of the original React investment tracker. It adds a React Router workspace backed by a Node.js/Express REST API, JWT authentication, and MongoDB/Mongoose persistent storage. The original Firebase portfolio screen remains available at `/`.

## Features

- Register and sign in with JWT authentication and bcrypt password hashing.
- Create, read, update, partially update, search, sort, paginate, and delete portfolio assets.
- Keep each user's assets isolated in MongoDB.
- Review current value, invested cost, and gain/loss in an accessible responsive dashboard.
- Check a live USD/INR reference rate from the public ExchangeRate-API endpoint.
- Use the original Firebase portfolio UI at `/` (requires its Firebase environment values).
- Tailwind CSS 4, React functional components, hooks, React Router, and Axios HTTP requests.

## Requirements

- Node.js 20 or newer and npm.
- MongoDB local instance or a MongoDB Atlas URI.
- Firebase project credentials only if using the original app at `/`.

## Install and run

```bash
npm install
Copy-Item .env.example .env
```

Set `MONGODB_URI` and a long random `JWT_SECRET` in `.env`. For local MongoDB, the example URI works if MongoDB runs on the default port. Start backend and frontend together:

```bash
npm run dev:all
```

Open <http://localhost:5173>. The original tracker is at `/`; the new login is at `/login`. Alternatively run `npm run dev:server` and `npm run dev` in separate terminals. The API listens on port 5000 by default. For a production build use `npm run build`, then set `NODE_ENV=production` and start with `npm start`; Express serves `dist` and the API from the same origin.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string (server only) |
| `JWT_SECRET` | Yes | Signs API access tokens; use a long random value |
| `GROQ_API_KEY` | For AI Advisor | Server-only Groq API key; also configure it in the deployment environment |
| `PORT` | No | API port, defaults to `5000` |
| `CLIENT_ORIGIN` | No | Allowed browser origin, defaults to Vite at `localhost:5173` |
| `NODE_ENV` | No | Set to `production` to serve the built frontend |
| `VITE_FIREBASE_*` | For original UI | Firebase client config |
| `VITE_X_Api_Key_*`, `VITE_GROQ_API_KEY`, `VITE_EMAILJS_*` | Optional original UI | Existing app's market, AI, and email integrations |

`.env` is ignored by Git. Never put server credentials in a variable prefixed with `VITE_`, because Vite exposes those values in the browser bundle.

## API

All portfolio routes require `Authorization: Bearer <token>`. Register or log in to obtain the token.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API and database readiness |
| `POST` | `/api/ai` | Send advisor chat messages to Groq via the server-side key |
| `POST` | `/api/auth/register` | Create account (201); validates email/password |
| `POST` | `/api/auth/login` | Log in and return JWT |
| `GET` | `/api/auth/me` | Return current authenticated user |
| `GET` | `/api/portfolios/assets` | List assets; supports `search`, `type`, `sort`, `order`, `page`, `limit` |
| `POST` | `/api/portfolios/assets` | Create an asset (201) |
| `PUT` | `/api/portfolios/assets/:assetId` | Replace an asset's editable fields |
| `PATCH` | `/api/portfolios/assets/:assetId` | Update selected editable fields |
| `DELETE` | `/api/portfolios/assets/:assetId` | Delete an asset |

Typical errors use `400` for invalid input, `401` for missing/invalid authentication, `404` for missing resources, `409` for an existing account email, and `500` for unexpected server failures. Responses are JSON.

### Example API flow

1. `POST /api/auth/register` with `{"name":"Sam","email":"sam@example.com","password":"strongpass123"}`.
2. Copy the returned token into a Postman bearer token authorization header.
3. `POST /api/portfolios/assets` with `{"name":"Example Fund","symbol":"EXF","type":"fund","quantity":4,"purchasePrice":100,"currentPrice":112}`.
4. Try `GET /api/portfolios/assets?search=Example&sort=currentPrice&order=desc&page=1&limit=10`.
5. Use the returned asset `_id` for `PUT`, `PATCH`, and `DELETE`.
6. Verify unsuccessful requests with a missing token (`401`), invalid create body (`400`), duplicate registration (`409`), or unknown asset ID (`404`).

## Postman collection

Import `postman/Portfolio-Tracker-2.postman_collection.json` and `postman/Portfolio-Tracker-2.local.postman_environment.json` into Postman, then select **Portfolio Tracker 2 Local**. For quick API testing without Atlas, run `npm run dev:api:memory`; it starts the API at port 5000 with a temporary MongoDB database. Run the collection requests in order: it registers a unique test account, stores the returned JWT, creates and edits a test asset, verifies validation/auth failures, deletes the asset, and checks login. Test data is cleared when the process stops. For persistent data, configure a real MongoDB URI in `.env`, start MongoDB, and use `npm run dev:server` instead. For a deployed API, change `baseUrl` to its origin.

## Structure

```text
server/
  controllers/   # auth and asset request handling
  middleware/    # JWT auth, request log, error handler
  models/        # User and Portfolio Mongoose schemas
  routes/        # Express route modules
  index.js       # middleware stack, DB connection, static hosting
src/
  api.js         # Axios client and REST calls
  AuthContext.jsx # shared auth state/context
  useAuth.js      # context hook
  Portal.jsx     # login, registration, protected workspace
  App.jsx        # original Firebase portfolio experience
```

## Testing and submission

Run the existing project checks with `npm test`, `npm run lint`, and `npm run build`. Test the API flow above in Postman, including successful and failed requests, auth failures, and invalid inputs. Capture screenshots of registration/login, the populated workspace, and representative Postman success/error responses for a short submission report. Deployment needs a hosted MongoDB URI and server environment variables; configure the host to build with `npm run build` and run `npm start`.
