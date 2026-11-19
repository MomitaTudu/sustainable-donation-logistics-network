# Sustainable Donation Logistics Network

A web platform that helps coordinate donations and their delivery by connecting donors, nonprofit organizations, and volunteers.

## Project Overview

The project is organized as two applications:

- **Frontend:** React, Vite, and React Router
- **Backend:** Django REST Framework with PostgreSQL

The frontend communicates with the backend through a REST API. The API includes account and authentication, donation, and logistics endpoints.

## Repository Structure

```text
.
├── backend/       # Django REST API and PostgreSQL integration
├── frontend/      # React web application
└── README.md
```

## Requirements

- Node.js and npm
- Python 3.12 or later
- PostgreSQL

## Getting Started

### 1. Configure the backend

In a terminal, move into the backend directory and create a virtual environment:

```sh
cd backend
python -m venv .venv
python -m pip install -r requirements.txt
```

Activate the virtual environment before installing dependencies. Use the command for your shell:

```sh
# macOS / Linux
source .venv/bin/activate
```

```powershell
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
```

Create `backend/.env` with your local settings. Use your own PostgreSQL database credentials and a new Django secret key:

```dotenv
DJANGO_SECRET_KEY=replace-with-a-long-random-secret
DEBUG=True
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432
```

Create the PostgreSQL database and user referenced above, then apply migrations and optionally create an administrator account:

```sh
python manage.py migrate
python manage.py createsuperuser
```

Start the API:

```sh
python manage.py runserver
```

By default, the API is available at `http://localhost:8000` and the Django admin at `http://localhost:8000/admin/`.

### 2. Configure the frontend

Open a second terminal from the repository root:

```sh
cd frontend
npm install
```

The frontend defaults to the local API at `http://localhost:8000/api`. To use a different API URL, create `frontend/.env.local`:

```dotenv
VITE_API_URL=http://localhost:8000/api
```

Start the development server:

```sh
npm run dev
```

Vite prints the local frontend URL in the terminal (typically `http://localhost:5173`).

## Available Frontend Commands

Run these from `frontend/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `frontend/dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

## API Routes

The API is mounted under `/api/`:

- `/api/auth/` — registration, login, token refresh, account, and password operations
- `/api/donations/` — list, create, view, and claim donations
- `/api/logistics/` — delivery listing, claiming, and status updates

## Environment and Security

- Keep `.env` and `.env.local` files private. Never commit real credentials, database passwords, or Django secret keys.
- The root `.gitignore` excludes environment files, local databases, virtual environments, dependencies, and build output.
- Frontend variables prefixed with `VITE_` are included in browser code. Use them only for public configuration, never for secrets.
- `DEBUG=True` and the included local host/CORS settings are intended for development. Configure secure production settings before deployment.

## Contributing

1. Create a branch for your change.
2. Make and verify your changes locally.
3. Open a pull request with a concise summary and relevant screenshots or notes.
