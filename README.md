# Real Estate Management (TypeScript) – Prueba Técnica

Monorepo:

- **backend**: Node.js + Express + PostgreSQL + Sequelize + JWT (TypeScript)
- **frontend**: React (Vite) + Tailwind (TypeScript)

## Requisitos
- Node.js 18+ (recomendado 20+)
- PostgreSQL 13+
- npm 9+

## Base de datos
Crea la BD:

```sql
CREATE DATABASE real_estate_management;
```

## Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

API: `http://localhost:3100`

Seed opcional (crea usuario demo + casas):
```bash
npm run seed
```

Credenciales seed:
- email: `demo@demo.com`
- password: `Demo1234!`

## Monorepo (un solo comando)
```bash
npm install
npm run dev
```

## Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Web: `http://localhost:5173`

---

## Endpoints

### Auth
- `POST /auth/register`
- `POST /auth/login`

### Users (JWT)
- `GET /users`
- `PUT /users/:id`
- `DELETE /users/:id`

### Houses (JWT)
- `POST /houses`
- `GET /houses` (filtros: `status`, `q`, `minPrice`, `maxPrice`)
- `GET /houses/:id`
- `PUT /houses/:id`
- `DELETE /houses/:id`

JWT: header `Authorization: Bearer <token>`
