# Expense Tracker Analytics

Gestor de gastos personales o de negocio con deteccion de anomalias y
proyecciones. Proyecto full stack dividido en tres servicios independientes.

## Stack

- **Base de datos:** MySQL 8 (fuente de verdad transaccional)
- **Backend / API Gateway:** Node.js + Express 5 (`mysql2`, `morgan`, JWT)
- **Motor de analisis:** Python + FastAPI (`pandas`, `numpy`)
- **Frontend:** React 19 + React Router (Vite)

## Arquitectura

```
[React 19 + Router] <--> [Express API Gateway] <--> [MySQL]
                                |
                                v
                       [FastAPI Analytics]
                        (anomalias + forecast)
```

- Express gestiona auth, CRUD y consultas transaccionales.
- FastAPI lee el historial de MySQL y calcula anomalias/proyecciones.
- React consume unicamente la API de Express.
- Los resultados analiticos se pueden cachear en `analytics_results`.

## Estructura del repositorio

```
expense-tracker-analytics/
├── .env.example        # variables de entorno de ejemplo
├── .gitignore
├── README.md
├── database/
│   ├── schema.sql      # tablas, FKs e indices
│   └── seed.sql        # datos de prueba (3-4 meses)
├── backend/            # Node + Express
├── analytics-fastapi/  # Python + FastAPI
└── frontend/           # React 19 + React Router
```

## Requisitos

- Node.js 20+ y pnpm
- Python 3.11+
- MySQL 8+

## Puesta en marcha

### 1. Variables de entorno

```bash
cp .env.example .env
# edita .env con tus credenciales reales
```

### 2. Base de datos

```bash
mysql -u root -p < database/schema.sql
mysql -u expense_user -h 127.0.0.1 -p < database/seed.sql
```

Crea la base `expense_tracker` y las tablas `users`, `categories`,
`transactions` y `analytics_results`. El `seed.sql` carga un usuario demo
con ~4 meses de movimientos (ago-dic 2026) y 3 gastos anomalos:

- Email: `demo@expense.test`
- Password: `secret123`

### 3. Backend Express

```bash
cd backend
pnpm install
pnpm dev          # http://localhost:3000
```

### 4. Motor de analisis (FastAPI)

```bash
cd analytics-fastapi
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000   # http://localhost:8000/docs
```

Endpoints (header obligatorio `X-Internal-Key: dev_clave_interna_compartida`):

- `POST /api/v1/analytics/anomalies` → `{ "user_id": 1, "months_lookback": 6 }`
- `POST /api/v1/analytics/forecast` → `{ "user_id": 1, "days_ahead": 30 }`
- `POST /api/v1/analytics/dashboard-summary` → anomalias + forecast en una llamada

### 5. Frontend React

```bash
cd frontend
pnpm install
pnpm dev          # http://localhost:5173
```

La app consume la API de Express usando `VITE_API_URL` del `.env` raiz
(`vite.config.js` apunta `envDir` a la raiz del monorepo). Pantallas:

- `/login` y `/register`: sesion JWT guardada en `localStorage`.
- `/dashboard`: KPIs, grafica SVG de gasto acumulado vs proyeccion,
  historial mensual y tabla de anomalias.
- `/transactions`: alta y borrado de transacciones con filtro por categoria.
- `/budgets`: creacion de categorias y limites mensuales con barras de avance
  calculadas a partir de las transacciones del mes en curso.