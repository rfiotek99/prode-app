# Prode App

App de prode para torneos de fútbol. Predecí 1/X/2 para cada partido y competí en el ranking global. Fixtures y resultados automáticos vía API.

## Stack

- **React Native + Expo** (iOS & Android)
- **Supabase** (Auth, PostgreSQL, Edge Functions)
- **football-data.org** (fixtures y resultados)

## Setup

### 1. Clonar e instalar

```bash
git clone https://github.com/rfiotek99/prode-app.git
cd prode-app
npm install
```

### 2. Variables de entorno

```bash
cp .env.example .env
```

Completar `.env` con:
- `EXPO_PUBLIC_SUPABASE_URL` — URL de tu proyecto Supabase
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` — anon key de Supabase
- `EXPO_PUBLIC_FOOTBALL_API_KEY` — key de [football-data.org](https://www.football-data.org/) (gratis)

### 3. Base de datos

En el SQL Editor de Supabase, ejecutar `supabase/schema.sql`.

### 4. Edge Function (sync automático)

```bash
supabase functions deploy sync-fixtures
```

Configurar el cron en Supabase Dashboard → Edge Functions → Cron:
```
0 */2 * * *   # cada 2 horas
```

Agregar secrets en Supabase:
- `FOOTBALL_API_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### 5. Agregar torneos

```sql
insert into tournaments (name, code) values
  ('Premier League', 'PL'),
  ('La Liga', 'PD'),
  ('Champions League', 'CL'),
  ('Copa del Mundo', 'WC');
```

### 6. Correr la app

```bash
npx expo start
```

## Sistema de puntos

| Resultado | Puntos |
|---|---|
| Acertaste 1/X/2 | 3 pts |
| Fallaste | 0 pts |

## Publicación

- **iOS**: `eas build --platform ios`
- **Android**: `eas build --platform android`
- Requiere cuenta [Expo EAS](https://expo.dev/eas)
