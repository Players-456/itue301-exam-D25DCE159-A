# 📦 SwiftParcel — Courier Booking & Tracking System

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black) ![Vite](https://img.shields.io/badge/Vite-Build%20Tool-646CFF?logo=vite&logoColor=white) ![Express](https://img.shields.io/badge/Express-REST%20API-000000?logo=express) ![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white) ![JWT](https://img.shields.io/badge/JWT-Authentication-7C3AED)

A full-stack courier booking and tracking platform that enables customers to book, track and cancel parcels, while delivery agents manage parcel status and hub availability. SwiftParcel combines reusable React components, secure REST APIs, persistent cloud storage, lazy loading, caching and event-driven notification processing.

## Academic Details

| Field | Details |
|---|---|
| University | CHARUSAT |
| Subject | ITUE301 — Advanced Web Development Frameworks |
| Semester | B.Tech. Semester 5 |
| Academic Year | 2026–27 |
| Examination | Open-Book Practical Examination |
| Set | A |
| Student | Dharmit Monani |
| Roll Number | D25DCE159 |
| GitHub | [Players-456](https://github.com/Players-456) |
| Repository | [itue301-exam-D25DCE159-A](https://github.com/Players-456/itue301-exam-D25DCE159-A) |

## Features

- Customer registration and login with bcrypt password hashing and one-hour JWT authentication.
- Protected customer routes and role-restricted, lazy-loaded Agent Panel.
- Parcel booking with live estimated charges and server-side charge calculation.
- Reusable ParcelCard with coloured status badges, EXPRESS tags and conditional cancellation.
- Customer-specific parcel history, client-side status filtering and cancellation without a full re-fetch.
- Sequential parcel status updates and operational hub management through agent APIs.
- MongoDB Atlas persistence with Mongoose validation, references and compound indexing.
- Hub response caching using node-cache with a 60-second TTL and explicit invalidation.
- EventEmitter-based asynchronous simulated notifications.
- Responsive gradient dashboard, loading indicators and structured error messages.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, Axios, CSS |
| Global state | React Context API and useState |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Security | jsonwebtoken, bcrypt, dotenv |
| Performance | React.lazy, Suspense, node-cache |
| Background processing | Node.js EventEmitter, asynchronous timers |
| API testing | Postman |
| Version control | Git and GitHub |

## System Architecture

```mermaid
flowchart TD
    A[React frontend] -->|HTTP / JSON / Bearer JWT| B[Express REST API]
    B --> C[Request logger and route middleware]
    C --> D[Route handlers and business rules]
    D --> E[Mongoose]
    E --> F[(MongoDB Atlas)]
    D --> G[node-cache: hubs]
    D -->|parcel-booked| H[EventEmitter]
    H --> I[Async notification listener]
```

## Project Structure

```text
SwiftParcel/
├── backend/
│   ├── config/cache.js
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateParcel.js
│   │   ├── notFound.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── seed.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── AgentPanel.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Install Node.js (a version supported by the installed Vite release), npm and Git. A MongoDB Atlas account and cluster are required for the cloud database setup. Postman is useful for API testing.

### 1. Clone the repository

```bash
git clone https://github.com/Players-456/itue301-exam-D25DCE159-A.git
cd itue301-exam-D25DCE159-A
```

### 2. Configure MongoDB Atlas

1. Create or select an Atlas cluster.
2. Create a database user with read/write access to the `swiftparcel` database.
3. Add your current IP address to the Atlas IP Access List.
4. Copy the application connection string and specify `swiftparcel` as the database name.
5. URL-encode special characters in the database password if necessary.

The database and collections are created as the application writes data. No local MongoDB server is required.

### 3. Start the backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Configure `backend/.env`:

```env
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/swiftparcel?retryWrites=true&w=majority
JWT_SECRET=REPLACE_WITH_A_RANDOM_SECRET
PORT=5000
```

Generate a random secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Seed the hubs and start the API:

```bash
npm run seed
npm start
```

Alternatively, use `node seed.js` and `node server.js`.

API base URL: `http://localhost:5000/api/v1`

### 4. Start the frontend

Open a separate terminal from the repository root:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

Configure `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

```bash
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`; another port such as 5174 may be selected if busy).

### 5. Create an agent account

Register a test account using the registration API or UI. In Atlas Data Explorer, locate that account in `swiftparcel > Customer` and change its role from `customer` to `agent`. Log in again to obtain a new JWT containing the agent role. Public registration deliberately ignores client-supplied roles.

## Task 1 — React Component Architecture, Routing and State

| Route | Page | Access |
|---|---|---|
| `/` | LoginPage | Public |
| `/book` | BookParcelPage | Customer |
| `/my-parcels` | MyParcelsPage | Authenticated; customer data restricted to customers |
| `/agent` | AgentPanel | Agent only; lazy-loaded |

AuthContext exposes `customer`, `token`, `role`, `login()` and `logout()`. ProtectedRoute redirects unauthenticated users to login and rejects unauthorized roles. NavBar uses React Router Link for client-side navigation.

ParcelCard receives `trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge` and `onCancel`. It displays a coloured status badge, an EXPRESS tag for express parcels and a Cancel button only for booked parcels. API operations remain in the parent page.

### Charge calculation

```javascript
const estimate = Math.round(
  (50 + 20 * Number(weightKg)) *
  (serviceType === 'express' ? 1.5 : 1)
);
```

The estimate is derived during render from controlled form inputs rather than stored in redundant state. The backend independently computes the authoritative charge.

| Weight | Service | Charge |
|---:|---|---:|
| 2 kg | Standard | ₹90 |
| 2 kg | Express | ₹135 |
| 5 kg | Express | ₹225 |
| 10 kg | Standard | ₹250 |
| 12 kg | Express | ₹435 |

## Task 2 — API Consumption and Lazy Loading

MyParcelsPage fetches data through Axios inside useEffect, handles loading/error states, logs out on HTTP 401 and filters the existing parcel array locally. Successful cancellation replaces the affected parcel in state using the API response. Booking displays the server-generated tracking ID.

AgentPanel is imported dynamically using React.lazy and rendered inside Suspense with a loading fallback. Role authorization runs before the lazy component is rendered.

### Measured bundle performance

Run `npm run build` with the original static import and again after replacing it with the lazy import. Record the same size metric (uncompressed main JavaScript file in kB) for both builds.

| Configuration | Main JS bundle size (kB) |
|---|---:|
| Before lazy loading | TODO: actual measurement |
| After lazy loading | TODO: actual measurement |

**Analysis:** Lazy loading separates the AgentPanel code into an independent chunk, reducing code needed for the initial route when the chunk is not otherwise shared. Record the actual measured reduction after both builds.

**Evidence:** Capture the final build output showing `AgentPanel-*.js`. Run `npm run preview`, open Chrome DevTools Network with cache disabled and Slow 3G throttling, and demonstrate that the AgentPanel chunk is requested only when the authorized `/agent` route opens.

## Task 3 — REST API and Authentication

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint (relative to base URL) | Access | Success |
|---|---|---|---|
| POST | `/auth/register` | Public | 201 |
| POST | `/auth/login` | Public | 200 |
| GET | `/hubs` | Public | 200 |
| PATCH | `/hubs/:id` | Agent | 200 |
| POST | `/parcels` | Customer | 201 |
| GET | `/parcels/my` | Customer | 200 |
| PATCH | `/parcels/:id/cancel` | Owner | 200 |
| PATCH | `/parcels/:id/status` | Agent | 200 |

Protected endpoints require `Authorization: Bearer <JWT>`.

### Middleware pipeline

`requestLogger → express.json() → cors() → routers → notFound → errorHandler`

Protected routes use `authGuard`; role-specific endpoints use `authorize(...roles)`. Booking also uses `validateParcel` before database operations. The logger captures the final HTTP status and elapsed time through the response finish event.

### HTTP status codes

| Code | Meaning in SwiftParcel |
|---|---|
| 200 | Successful login, read or update |
| 201 | Customer or parcel created |
| 400 | Invalid input, unavailable hub or invalid status transition |
| 401 | Missing, invalid or expired authentication |
| 403 | Role or ownership restriction |
| 404 | Resource or route not found |
| 409 | Duplicate email or unique value conflict |
| 500 | Unexpected server error |

### Richardson Maturity Model

The API reaches **Level 2** because it uses resource-oriented URLs, appropriate HTTP methods and meaningful HTTP status codes. It does not reach Level 3 because responses do not provide HATEOAS hypermedia controls.

### Sample booking request

```http
POST /api/v1/parcels
Authorization: Bearer <CUSTOMER_TOKEN>
Content-Type: application/json
```

```json
{
  "originHubId": "REPLACE_WITH_OPERATIONAL_HUB_ID",
  "destinationCity": "Surat",
  "weightKg": 2,
  "serviceType": "express"
}
```

Expected result: HTTP 201 with a generated tracking ID, charge ₹135 and status `booked`. Use actual IDs and tokens from the register/login/hubs responses.

## Task 4 — MongoDB Schema Design and Business Rules

The exact collection names are `Customer`, `Hub` and `Parcel`. All three schemas use timestamps.

| Collection | Fields and constraints |
|---|---|
| Customer | name required; email required, unique, lowercase and validated; password required and select:false; phone String; role enum customer/agent/admin |
| Hub | name and city required; pincode required and six-digit pattern; isOperational defaults to true |
| Parcel | unique required trackingId; required Customer and Hub references; required destinationCity; weightKg 0.1–30; serviceType enum standard/express; nonnegative charge; status enum |

Parcel uses the compound index `{ customerId: 1, createdAt: -1 }` to support customer-specific newest-first queries. The customer parcel endpoint populates the origin hub name and city.

### Seed data

| Hub | City | Pincode | Initial status |
|---|---|---|---|
| SwiftParcel Anand Hub | Anand | 388001 | Operational |
| SwiftParcel Ahmedabad Hub | Ahmedabad | 380001 | Operational |
| SwiftParcel Vadodara Hub | Vadodara | 390001 | Closed |

### Business rules

- Only operational hubs can accept bookings.
- Charge and tracking ID are generated on the server; client-supplied charge is ignored.
- Only the owner can cancel a parcel, and only while it is booked.
- Agents can move a parcel forward by exactly one status at a time.
- Conditional database updates protect against competing status changes.

```mermaid
stateDiagram-v2
    [*] --> booked
    booked --> in_transit
    in_transit --> out_for_delivery
    out_for_delivery --> delivered
    booked --> cancelled
    delivered --> [*]
    cancelled --> [*]
```

Mongoose ValidationError maps to HTTP 400 with validation messages, duplicate key error 11000 maps to HTTP 409, and CastError maps to HTTP 400. Test a duplicate registration or invalid parcel input and capture the actual response.

## Task 5 — Caching, Events and Scaling

### In-memory caching

`GET /hubs` uses the cache key `hubs:all` with a 60-second TTL. A cache miss queries MongoDB, stores the result and returns `X-Cache: MISS`. A cache hit returns the cached result with `X-Cache: HIT`. Successful agent hub updates delete the cache key.

### Measured cache response times

Use Postman to toggle a hub (invalidating the cache), send GET /hubs once for MISS and immediately again for HIT. Repeat for three trials and record actual response times in milliseconds.

| Trial | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | TODO | TODO |
| 2 | TODO | TODO |
| 3 | TODO | TODO |
| Average | TODO | TODO |

Average = (Trial 1 + Trial 2 + Trial 3) / 3.

**Interpretation:** TODO — compare the measured averages and state whether cache hits reduced response time by avoiding the Atlas database query.

### Event-driven asynchronous processing

A custom ParcelEvents class extends EventEmitter and exports a shared instance. After a parcel is saved, the `parcel-booked` event carries its tracking ID, destination city and customer email to the notification listener. The listener simulates a two-second SMS operation using an asynchronous timer, catches errors and logs completion. No real SMS is sent.

Expected log sequence (illustrative; capture real terminal output):

```text
[NOTIFY] start <timestamp> <trackingId>
[POST] [/api/v1/parcels] [201] [<measured time> ms]
[NOTIFY] done <timestamp> SMS simulated for <trackingId>
```

EventEmitter invokes listeners synchronously, but the listener yields at its asynchronous delay, allowing the booking response to finish before notification completion.

### Scaling analysis — three backend instances

- Each node-cache instance has independent memory, so invalidating one cache can leave stale hub data in the other two instances.
- Replace local caches with a shared Redis cache for consistent cross-instance access and invalidation.
- An in-process EventEmitter cannot distribute events across instances and pending notifications can be lost when a process crashes.
- Replace it with a durable message queue such as RabbitMQ or Redis-backed BullMQ and independent notification workers.
- Externalizing cache and background job state allows stateless API instances to scale behind a load balancer.

## Testing and Examination Evidence

The following are the expected verification cases; record actual results during testing.

| Test | Expected result |
|---|---|
| Register and log in | 201 and 200; JWT issued on login |
| Duplicate registration | 409 |
| Book 2 kg express parcel | 201; charge ₹135 |
| Book with weight above 30 kg | 400 |
| Access protected endpoint without token | 401 |
| Customer accesses agent endpoint | 403 |
| Cancel another customer's parcel | 403 |
| Cancel own booked parcel | 200; cancelled |
| Skip a parcel status | 400 |
| Toggle hub and fetch twice | MISS, then HIT |
| Open authorized Agent Panel | Separate JS chunk loads |
| Book parcel | HTTP 201 logged before notification completion |

### PDF report checklist

- [ ] MyParcelsPage with status badges and filter.
- [ ] Postman booking response with HTTP 201.
- [ ] Postman HTTP 400 or 409 error response.
- [ ] Production build output with separate AgentPanel chunk.
- [ ] DevTools Network evidence under Slow 3G.
- [ ] Postman X-Cache MISS and HIT headers.
- [ ] Console evidence of HTTP 201 before `[NOTIFY] done`.
- [ ] Atlas Data Explorer showing a saved Parcel document.

Report filename: `D25DCE159_SetA_Report.pdf`.

## Security and Configuration

- Passwords are hashed with bcrypt and never returned in API responses.
- JWTs expire after one hour; backend middleware enforces authentication and roles.
- Real `.env` files and node_modules are excluded from Git; only `.env.example` templates are committed.
- The local demonstration uses browser localStorage for authentication and CORS for frontend/backend communication. Production deployment should restrict allowed origins, use HTTPS and adopt stronger token-storage and session protections.

## Final Submission

Repository: https://github.com/Players-456/itue301-exam-D25DCE159-A

Retrieve the final commit SHA after committing and pushing all changes:

```bash
git rev-parse HEAD
```

Submit the public repository URL, final commit SHA and `D25DCE159_SetA_Report.pdf` through the faculty-provided Google Form.

---

Developed for the ITUE301 AWDF practical examination, CHARUSAT.
