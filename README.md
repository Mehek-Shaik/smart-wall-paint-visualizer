# Smart Wall Paint Visualizer

> **"Visualize Your Walls Before You Paint"**

A full-stack web application built with **React 19, TypeScript, Vite, Tailwind CSS, Node.js, Express, MongoDB (Mongoose), and HTML5 Canvas** that allows homeowners and interior designers to upload room photographs, isolate individual walls, preview authentic paint pigments and wallpaper textures with lighting blend modes, compare before/after views, save projects to their account, and export clean high-resolution PNG designs.

---

## 1. Problem Statement

Choosing interior wall colours or wallpaper textures from small paper swatches or phone screens often leads to expensive repainting mistakes. Homeowners and designers struggle to judge how a specific hue, sheen finish, or repeating wallpaper pattern will look against their room's actual lighting, shadows, furniture, and adjacent walls before committing to physical paint.

## 2. Objectives

- Provide an interactive browser-based wall visualization studio using HTML5 Canvas without altering the original room photograph.
- Restrict paint and wallpaper rendering strictly inside user-defined wall masks (polygon and freehand brush with eraser).
- Support multi-wall dual-tone designs with independent colours, patterns, finishes, opacities, and pattern scales per wall.
- Persist user accounts, projects, palettes, and favourites securely via a RESTful Express backend and MongoDB/Mongoose data layer.
- Provide a role-protected Admin Console with real database-driven analytics and full CRUD management for colours, patterns, users, and projects.
- Enforce strong backend security controls covering authentication, role authorization, project ownership isolation, and strict room image upload validation.

## 3. Features

### User Features
- **Public Landing Page**: Interactive sample catalogue preview of seeded paint swatches and featured wallpaper textures (clearly distinguished from user project data).
- **Authentication & Profile**: Register, login, logout, profile updates, password updates, and favourite colours/wallpapers synced to the backend.
- **Room Upload**: Upload JPG, JPEG, or PNG room photographs up to 10 MB with MIME, extension, and binary magic-byte verification.
- **HTML5 Canvas Wall Paint Studio**:
  - **Polygon Selection**: Click corners around a wall, auto-close at start vertex, cancel, clear, rename, delete, and drag vertices to reshape.
  - **Brush Selection & Eraser**: Freehand brush painting with adjustable brush size (10–90 px), real-time `destination-out` eraser, edit existing brushed walls, clear draft strokes.
  - **Multi-Wall Dual-Tone Support**: Define multiple independent walls per room, each storing its own colour or wallpaper pattern, finish sheen, opacity, and scale.
  - **Paint Application & Optical Controls**: Searchable colour library, dynamic categories, Favourites filter, Matte/Eggshell/Satin/Semi-Gloss finishes, opacity slider, lighting blend modes (`multiply`, `soft-light`, `overlay`, `source-over`), brightness, and contrast.
  - **Wallpaper & Pattern Application**: Repeating canvas textures with adjustable pattern scale (`0.4x–2.5x`).
  - **Undo / Redo History**: Up to 30-step ref-safe history stack with `Ctrl+Z` / `Ctrl+Y` shortcuts.
  - **Before / After & Split Comparison**: Toggle Original (`Before`), Painted (`After`), or drag the interactive `Split Slider`.
  - **Clean PNG Export**: Offscreen rendering exports the painted room without UI handles, outlines, or divider bars.
- **Project Management & Saved Designs Gallery**: Create, save, save as new copy, rename, reopen (restoring wall coordinates, brush strokes, colours, patterns, opacity, and optical settings), duplicate, delete (in-page confirmation modal), search, and download PNGs.

### Admin Features (`/admin/*`, requires `ADMIN` role)
- **Admin Dashboard & Analytics**: Live database KPIs—total users, total projects, total colours, total patterns, saved designs, recently created projects, most-used colours, and most-used patterns.
- **Colour Management**: Add, edit, delete, search, filter by category, HEX/RGB validation, brand, manufacturer, finish options, tags, and optional swatch image URL.
- **Pattern Management**: Add, edit, delete, search, filter, style/category metadata, repeating scale bounds (`0.2–5`), and safe image URL checks.
- **User Management**: Search users, inspect roles and project counts, update roles, and delete accounts (self-demote and self-delete are blocked; `passwordHash` is never exposed).
- **Project Management**: View project metadata with owner details and delete projects.

## 4. Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide Icons, HTML5 Canvas 2D |
| **Backend** | Node.js, Express 4, TypeScript (executed via `tsx` in dev, bundled to `dist/server.cjs` via `esbuild` for production) |
| **Database** | MongoDB with Mongoose 9 (with an automatic embedded in-memory/file-backed fallback store if MongoDB is unreachable during local demo startup) |
| **Authentication** | BCrypt password hashing (`bcryptjs`) + JSON Web Tokens (`jsonwebtoken`) |
| **File Uploads** | `multer` disk storage with MIME, extension, 10 MB size limit, and binary magic-byte header validation |

> **Note on `/frontend/` directory**: The repository retains an inactive Angular reference folder (`frontend/`) from an earlier architectural template. The active running application uses the root React + Vite frontend (`src/`) served together with the Express API (`backend/src/`) via `server.ts`.

## 5. System Architecture

The backend follows a layered **Controller → Service → Repository → Model** architecture mounted inside Express under `/api`. In development, `server.ts` mounts Vite middleware so both frontend and API share port `3000`. In production (`npm start`), `dist/server.cjs` serves the compiled static frontend (`dist/`) and the `/api` routes from the same server.

```text
React 19 + Vite Frontend (src/)
   │  HTTP / JSON + Bearer JWT + Multipart Upload
   ▼
Express Server (server.ts / backend/src/app.ts)
   ├── Security Middleware (CORS Allowlist, Hardened /uploads static serving)
   ├── Auth & RBAC Middleware (JWT verify, ADMIN role check)
   ├── Upload Middleware (Multer + MIME + Ext + Magic-Byte check)
   └── Routes → Controllers → Services → Repositories → Mongoose Models
                                                           │
                                                           ▼
                                                MongoDB (or Embedded Store Fallback)
```

## 6. Folder Structure

```text
.
├── .env.example                 # Environment variable placeholders (no secrets)
├── index.html                   # Vite HTML entry point & SEO metadata
├── metadata.json                # App metadata
├── package.json                 # Scripts & dependencies
├── server.ts                    # Unified Express + Vite (dev) / Static (prod) entry point
├── tsconfig.json                # TypeScript config
├── vite.config.ts               # Vite bundler config
├── uploads/                     # Server-stored validated JPG/JPEG/PNG room uploads
├── src/                         # ACTIVE React 19 + TypeScript frontend
│   ├── App.tsx                  # Client router, auth guards, layout shell
│   ├── main.tsx                 # React entry point
│   ├── index.css                # Tailwind CSS global styles
│   ├── types.ts                 # Shared TypeScript interfaces
│   ├── components/
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   ├── pages/
│   │   ├── public/              # LandingPage, LoginPage, RegisterPage
│   │   ├── user/                # UserDashboard, UploadRoom, WallPaintVisualizer,
│   │   │                        # SavedDesigns, ProjectDetails, ProfilePage
│   │   └── admin/               # AdminLogin, AdminDashboard, ManageColors,
│   │                            # ManagePatterns, ManageUsers, ManageProjects
│   ├── services/
│   │   └── api.ts               # REST API client + token session helper
│   └── utils/
│       └── canvasRenderer.ts    # Polygon/brush masking, blending, hit-testing, PNG export
├── backend/
│   └── src/
│       ├── app.ts               # Express app factory, CORS, /uploads, error handler
│       ├── config/              # database.ts, jwt.ts, storage.ts
│       ├── controllers/         # auth, user, color, pattern, project, upload, admin
│       ├── middlewares/         # auth, admin, upload, error
│       ├── models/              # user, project, color, pattern (Mongoose schemas)
│       ├── repositories/        # Data access abstraction (MongoDB + embedded fallback)
│       ├── routes/              # index, auth, user, color, pattern, project, upload, admin
│       ├── seeds/               # seed.ts (initial sample colours, patterns & demo accounts)
│       └── services/            # Business logic & validation
└── frontend/                    # Legacy inactive Angular reference skeleton (not built/served)
```

## 7. Database Collections & Schema

### `Users`
| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | Required, trimmed |
| `email` | String | Required, unique index, lowercase |
| `passwordHash` | String | Required, BCrypt hash; stripped in `toJSON` and `toObject` |
| `role` | `'USER' \| 'ADMIN'` | Default `'USER'`; public registration forces `'USER'` |
| `favoriteColors` | String[] | Colour IDs or names |
| `favoritePatterns` | String[] | Pattern IDs or names |
| `createdAt` / `updatedAt` | Date | Managed by Mongoose timestamps |

### `Colors`
| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | Required, unique/checked for duplicates |
| `hex` | String | Required, validated HEX (`#RRGGBB` / `#RGB`) |
| `rgb` | String | Derived/validated RGB string (e.g., `"51, 85, 119"`) |
| `brand` / `manufacturer` | String | Optional catalogue metadata |
| `finishOptions` | String[] | e.g., `Matte`, `Eggshell`, `Satin`, `Semi-Gloss` |
| `category` | String | Indexed for filtering |
| `tags` | String[] | Searchable tags |
| `swatchImage` | String | Optional safe image URL |
| `createdAt` / `updatedAt` | Date | Managed by Mongoose timestamps |

### `Patterns`
| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | Required |
| `style` / `category` | String | Indexed for filtering |
| `imageUrl` | String | Required, safe URL |
| `thumbnailUrl` | String | Optional safe URL |
| `scale` / `scalingInfo` | Number / Object | Repeat mode & scale bounded `0.2–5` |
| `description` | String | Optional |
| `createdAt` / `updatedAt` | Date | Managed by Mongoose timestamps |

### `Projects`
| Field | Type | Notes |
| --- | --- | --- |
| `userId` | ObjectId / Ref | Owner reference (`Users`), indexed |
| `name` | String | Required, trimmed |
| `originalImageUrl` | String | Original room photo (never overwritten by paint edits) |
| `processedImageUrl` | String | Optional preview snapshot |
| `wallSelections` | Array | Each wall stores `id`, `name`, `type` (`polygon` \| `brush`), `points`, `brushStrokes`, `colorHex`, `colorName`, `finish`, `opacity`, `patternId`, `patternName`, `patternUrl`, `patternScale` |
| `appliedColors` | Array | Persisted summary for gallery & analytics |
| `appliedPatterns` | Array | Persisted summary for gallery & analytics |
| `settings` | Object | `brightness`, `contrast`, `opacity`, `blendMode` |
| `createdAt` / `updatedAt` | Date | Managed by Mongoose timestamps |

## 8. Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd smart-wall-paint-visualizer

# 2. Install dependencies
npm install

# 3. Create your environment file from the template
cp .env.example .env
```

## 9. Environment Variables

Configure `.env` (never commit real secrets to version control):

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Runtime mode (`development` or `production`) | `development` |
| `APP_URL` | Deployed origin allowed by CORS | `http://localhost:3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/smart_wall_paint_visualizer` |
| `JWT_SECRET` | Strong random secret (32+ chars) for signing JWTs | *(generate securely)* |
| `JWT_EXPIRES_IN` | Token expiration duration | `7d` |
| `UPLOAD_DIR` | Directory for validated room photo uploads | `./uploads` |
| `ADMIN_DEFAULT_EMAIL` | Seeded administrator email | `admin@smartpaint.com` |
| `ADMIN_DEFAULT_PASSWORD` | Seeded administrator password | *(set a strong password)* |

> If `JWT_SECRET` is omitted, the backend generates a temporary 32-byte random secret per process with a warning log (tokens invalidate on restart). Always set `JWT_SECRET` in production.

## 10. MongoDB Setup

### Option A: Local MongoDB
1. Install MongoDB Community Server and start the `mongod` service.
2. Set `MONGODB_URI="mongodb://localhost:27017/smart_wall_paint_visualizer"` in `.env`.

### Option B: MongoDB Atlas
1. Create a free cluster on MongoDB Atlas and create a database user.
2. Allow your server IP in Network Access.
3. Copy your connection string into `MONGODB_URI` in `.env`.

### Fallback Mode (Demo Environments)
If MongoDB is unreachable during startup, the app logs a notice and runs against an **embedded document store** so local demonstrations continue working. Check `GET /api/health` to see `{ "database": { "connected": true|false, "mode": "mongodb"|"embedded-store" } }`.

## 11. Running Frontend & Backend

Both the React frontend and Express backend run together on port `3000`:

```bash
# Development server (Express API + Vite middleware with live reload)
npm run dev

# TypeScript static typecheck
npm run lint

# Production build (builds frontend to dist/ and backend to dist/server.cjs)
npm run build

# Start production server
npm start
```

Open `http://localhost:3000` in your browser.

## 12. API Documentation

Base URL: `/api`

### Health
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server status and database mode (`mongodb` or `embedded-store`) |

### Authentication
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new `USER` account (public role escalation blocked) |
| `POST` | `/api/auth/login` | Public | Authenticate user/admin and return JWT |
| `POST` | `/api/auth/logout` | Bearer JWT | Authenticated logout acknowledgement |
| `GET` | `/api/auth/me` | Bearer JWT | Return current authenticated user profile |

### User Profile & Favourites
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/users/profile` | Bearer JWT | Fetch current user profile |
| `PUT` | `/api/users/profile` | Bearer JWT | Update name and/or password |
| `POST` | `/api/users/favorites/colors/:id` | Bearer JWT | Toggle favourite paint colour |
| `POST` | `/api/users/favorites/patterns/:id` | Bearer JWT | Toggle favourite wallpaper pattern |

### Public Catalogue
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/colors` | Public | List/search/filter paint colours |
| `GET` | `/api/colors/:id` | Public | Fetch single colour |
| `GET` | `/api/patterns` | Public | List/search/filter wallpaper patterns |
| `GET` | `/api/patterns/:id` | Public | Fetch single pattern |

### Room Upload
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/upload` | Bearer JWT | Upload single room photo (`image` multipart field). Validates JPG/JPEG/PNG MIME, extension, magic bytes, and 10 MB limit. |

### Projects (Owner-Scoped)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/projects` | Bearer JWT | Create new project |
| `GET` | `/api/projects` | Bearer JWT | List current user's projects |
| `GET` | `/api/projects/:id` | Bearer JWT | Read own project (`403` for other users) |
| `PUT` | `/api/projects/:id` | Bearer JWT | Update/rename own project (`403` for other users) |
| `DELETE` | `/api/projects/:id` | Bearer JWT | Delete own project (`403` for other users) |
| `POST` | `/api/projects/:id/duplicate` | Bearer JWT | Duplicate own project (`403` for other users) |

### Administration (`ADMIN` Role Required)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/stats` | `ADMIN` | Real database KPIs, top colours/patterns, recent projects |
| `GET` | `/api/admin/users` | `ADMIN` | List/search users with project counts (no `passwordHash`) |
| `PUT` | `/api/admin/users/:id/role` | `ADMIN` | Update user role (cannot demote self) |
| `DELETE` | `/api/admin/users/:id` | `ADMIN` | Delete user (cannot delete self) |
| `GET` | `/api/admin/projects` | `ADMIN` | List all projects with owner info |
| `DELETE` | `/api/admin/projects/:id` | `ADMIN` | Delete any project |
| `POST` | `/api/admin/colors` | `ADMIN` | Create colour |
| `PUT` | `/api/admin/colors/:id` | `ADMIN` | Update colour |
| `DELETE` | `/api/admin/colors/:id` | `ADMIN` | Delete colour |
| `POST` | `/api/admin/patterns` | `ADMIN` | Create pattern |
| `PUT` | `/api/admin/patterns/:id` | `ADMIN` | Update pattern |
| `DELETE` | `/api/admin/patterns/:id` | `ADMIN` | Delete pattern |

## 13. Authentication & Authorization

- Passwords are hashed with `bcryptjs` and `passwordHash` is stripped from Mongoose JSON/object serialization and every API response.
- JWTs are signed using `JWT_SECRET` with configurable expiration (`JWT_EXPIRES_IN`, default `7d`).
- Protected endpoints verify `Authorization: Bearer <token>` on the backend.
- Admin routes (`/api/admin/*`) enforce `role === 'ADMIN'` via server-side middleware—frontend hiding alone is never trusted.
- Project routes enforce ownership (`project.userId === req.user.id`), returning `403` on cross-user access attempts.
- Room uploads enforce strict `.jpg`, `.jpeg`, and `.png` allowlisting, random crypto filenames, binary signature checks, path-traversal protection, and `X-Content-Type-Options: nosniff` when serving `/uploads`.
- Search filters escape regex metacharacters to prevent regex errors and ReDoS.

## 14. Admin Setup

On startup, `backend/src/seeds/seed.ts` ensures an administrator account exists:
- Uses `ADMIN_DEFAULT_EMAIL` and `ADMIN_DEFAULT_PASSWORD` when configured in the environment.
- For local development without custom environment overrides, the local seed creates the default account configured in `seed.ts` (`admin@smartpaint.com`).
- **Always set a strong `ADMIN_DEFAULT_PASSWORD` in production and staging environments.**

## 15. Testing Instructions

### Automated Checks
```bash
# Type check
npm run lint

# Full production build (frontend + backend bundle)
npm run build
```

### Manual End-to-End Verification Checklist
1. **User Flow**: Landing Page → Register → Login → Dashboard → Upload JPG/PNG Room → Polygon Selection → Brush Selection & Eraser → Apply Colour & Finish → Adjust Opacity & Blend Mode → Apply Wallpaper Pattern & Scale → Before/After & Split Slider → Undo/Redo → Save Project → Reopen Project → Rename / Edit → Duplicate / Save As New → Download PNG → Delete Project → Logout.
2. **Admin Flow**: Admin Login (`/admin/login`) → Dashboard KPIs → User Management (search, view project counts) → Colour Management (add, edit, filter, delete) → Pattern Management (add, edit, filter, delete) → Project Management (inspect owners, delete) → Verify analytics update from real records.
3. **Security Checks**:
   - Unauthenticated requests to `/api/projects` and `/api/admin/stats` return `401`.
   - Normal `USER` requests to `/api/admin/*` return `403`.
   - User B attempting to read/edit/duplicate/delete User A's project returns `403`.
   - Uploading `.svg`, `.txt`, or fake `.png` files returns `400`; files >10 MB return `413`.
   - No `passwordHash` or backend secrets appear in API responses or frontend `dist/` bundles.

## 16. Deployment Instructions

1. **Build the application**:
   ```bash
   npm run lint && npm run build
   ```
   This produces the static frontend in `dist/` and the bundled Express server in `dist/server.cjs`.
2. **Configure production environment variables** in your hosting platform (AI Studio Publish / Cloud Run / Render / Railway):
   - `NODE_ENV=production`
   - `PORT=3000`
   - `APP_URL=<your-production-https-url>`
   - `MONGODB_URI=<your-mongodb-atlas-uri>`
   - `JWT_SECRET=<strong-32+-char-random-secret>`
   - `JWT_EXPIRES_IN=7d`
   - `ADMIN_DEFAULT_EMAIL=<your-admin-email>`
   - `ADMIN_DEFAULT_PASSWORD=<strong-admin-password>`
3. **Start command**:
   ```bash
   npm start
   ```
4. **Publishing in AI Studio**: Click **Publish** in the top bar of AI Studio, configure any required Secrets (`MONGODB_URI`, `JWT_SECRET`, `ADMIN_DEFAULT_EMAIL`, `ADMIN_DEFAULT_PASSWORD`), and confirm deployment. Verify `GET /api/health` after the service starts.

> **Important**: Ephemeral container disks reset uploaded files on redeploy. For long-term production deployments, mount a persistent volume for `UPLOAD_DIR` or migrate room uploads to cloud object storage (such as Google Cloud Storage or Amazon S3).

## 17. Limitations & Future Enhancements

### Current Limitations
- Room walls are selected manually (Polygon and Brush tools); automatic AI segmentation is intentionally out of scope.
- When no external MongoDB server is reachable, the backend falls back to an embedded store (suitable for demos, not multi-instance production scaling).
- Uploaded room images are stored locally on disk under `UPLOAD_DIR`.
- JWT logout clears the client session; server-side token revocation/blacklisting is not yet implemented.
- External API rate limiting (e.g., Redis-backed) is not yet enabled.
- Cross-origin external room images used without CORS headers can prevent canvas PNG export (locally uploaded photos always export cleanly).

### Future Enhancements
- AI-assisted automatic wall, ceiling, and trim detection
- AR / live camera room preview
- Paint volume estimator (square footage and litre calculation)
- Persistent cloud object storage for room uploads
- Server-side refresh tokens, token revocation list, and rate limiting
- Multi-user shared moodboards and paint ordering integrations
