# Vue 3 Boilerplate

A client-rendered Vue 3 starter built with Vite, strict TypeScript, Vue Router and Pinia. It includes a translated interface, light and dark themes, a lazy-loaded validation example and a REST client. **No API server, database or real account creation is included.**

## Start locally

Use Node.js 24 LTS and npm 10 or newer. The repository includes a Node version file and an npm lockfile.

```sh
git clone https://github.com/ExcuseMeBro/vue3-boilerplate.git
cd vue3-boilerplate
nvm install
nvm use
cp .env.example .env
npm ci
npm run dev
```

If you already have a compatible Node installation, skip the nvm commands. Visit [localhost:3000](http://localhost:3000). The development server listens on all interfaces; use a trusted network.

| Route | What it demonstrates |
| --- | --- |
| `/` | Counter, AutoAnimate transitions, Maska input and language selection |
| `/form` | Local form validation with VeeValidate, field errors and translated feedback |
| Other paths | A client-side not-found page with a link back home |

The form checks input in the browser. It does not post credentials, create an account or print passwords. Use example data only. Form rules and components load with the form route, not at application startup.

## Configuration

| Variable | Default | Use |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Absolute REST base URL, **without** a trailing slash |
| `VITE_DEV_PORT` | `3000` | Port for both development and preview (strict; no automatic fallback) |

Restart Vite after editing `.env`. Vite embeds public values at **build time**: changing the environment on a static server does not change an existing build. Never put private API keys or signing secrets in `VITE_*` variables. Configure CORS on the API if it uses a different origin.

## Scripts

| Command | Behavior |
| --- | --- |
| `npm run dev` | Run Vite with hot reload |
| `npm run check` | Run read-only linting, tests and TypeScript checks |
| `npm run type-check` | Run `vue-tsc --noEmit` on the application |
| `npm test` | Run Node tests, including locale key and placeholder parity |
| `npm run lint:ci` | Check formatting, imports and lint rules without editing |
| `npm run lint` / `npm run format` | Apply Biome fixes or formatting; review changes before committing |
| `npm run audit` | Check npm dependencies; fail on moderate or higher advisories |
| `npm run build` | Type-check, then emit an ES2022 production bundle to `dist/` |
| `npm run preview` | Serve the last build locally; not a production server |

## Where to make changes

| Location | Responsibility |
| --- | --- |
| `src/main.ts`, `src/App.vue` | Install Pinia, Router, i18n, AutoAnimate and Maska; render the active layout |
| `src/router.ts`, `src/modules/main/routes.ts` | Route guard, history, not-found fallback and lazy pages |
| `src/layouts/`, `src/core/components/` | Page shell, navbar, language/theme switchers and field components |
| `src/modules/main/views/` | Home and form examples |
| `src/core/plugins/`, `src/core/languages/` | Locale selection, dictionaries and validation rules |
| `src/core/services/` | HTTP requests, API errors and token storage |
| `src/modules/auth/` | Auth models, service calls and Pinia store |
| `src/assets/css/`, `tailwind.config.cjs` | Tailwind CSS, DaisyUI themes and reduced-motion styles |
| `vite.config.ts` | `@` → `src/` alias, server ports and bundle configuration |

To add a page, create a component under `src/modules/main/views/` and append a record to the route array in `src/modules/main/routes.ts`:

```ts
{
  path: '/profile',
  name: 'Profile',
  component: () => import('@/modules/main/views/Profile.vue'),
  meta: { requiresAuth: true },
}
```

The optional guard redirects unauthenticated visitors to the home page. It is a navigation convenience, **not** authorization. Check permissions server-side on every protected request.

## REST client

Import `api` from `@/core/services/api.service`. Paths start with a slash and are appended to the API base. Example for a backend that implements `GET /projects`:

```ts
import { api, ApiError } from '@/core/services/api.service'

type Project = { id: string; name: string }

async function listProjects() {
  try {
    return await api.get<Project[]>('/projects', { params: { page: 1 } })
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return []
    throw error
  }
}
```

- `get` and `delete` take a path and request options. `post`, `put` and `patch` take a path, JSON body and optional options.
- Use `apiRequest` for custom requests, including FormData. Pass `signal` to cancel a request.
- The client sets `Accept`, `Accept-Language` and, when present, the bearer token. Pass `auth: false` to omit it. Use only trusted paths for authenticated requests.
- A 204 returns `null`; other responses are parsed as JSON or text. HTTP errors expose `ApiError.status` and `ApiError.data`. Network failures may throw other errors.

## Backend and session contract

`useAuthStore()` provides `login`, `register`, `fetchCurrentUser`, `logout`, `user`, `loading` and `isAuthenticated`. All endpoint paths below are relative to `VITE_API_BASE_URL`.

| Method | Path | Request / response |
| --- | --- | --- |
| POST | `/auth/login` | Email and password → session |
| POST | `/auth/register` | Name, email, password and optional `passwordConfirmation` → session |
| GET | `/auth/me` | Bearer token → user object |
| POST | `/auth/refresh` | `{ refreshToken }` → session; explicit service call only |
| POST | `/auth/logout` | End the session; the store clears local state even on failure |

Example session response:

```json
{
  "accessToken": "<access JWT>",
  "refreshToken": "<optional refresh JWT>",
  "user": { "id": 1, "name": "Ali", "email": "ali@example.org" }
}
```

Tokens are stored under `auth.accessToken` and `auth.refreshToken` in localStorage. Call `fetchCurrentUser()` to restore the profile after a reload. A 401 clears stored tokens and dispatches `auth:unauthorized` after the response body is parsed. Return valid JSON when setting `Content-Type: application/json`: empty or malformed JSON throws before cleanup. There is no automatic refresh or replay. Token presence is not proof of validity. Use HTTPS and evaluate server-managed HttpOnly cookies for production applications exposed to XSS risk.

## Languages, styling and forms

English, Uzbek and Russian dictionaries live in `src/core/languages/`. The app uses a supported saved locale, then the browser language, then English. The switchers share Vue I18n state; selection is saved under `locale` and updates the document language.

```ts
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
// In a template: {{ t('home.counter', { count }) }}
```

Keep keys and placeholders consistent in all dictionaries and run `npm test`. The theme switcher stores `theme` and changes the root `data-theme` attribute. Use DaisyUI semantic colors so both modes work. See `PForm.vue` for the validation schema and `src/core/plugins/veeValidation.ts` for rule-to-message mappings. Replace the sample rules and connect a real submit handler before accepting registrations.

## Build and deploy

```sh
npm run check
npm run audit
VITE_API_BASE_URL=https://api.example.org/api npm run build
npm run preview
```

Stop the dev server before previewing on the same port. Publish **only `dist/`** to a static host. Configure history fallback so a direct visit or refresh on `/form` loads the SPA. For example, with Nginx serving `dist/` as its root:

```nginx
location /assets/ {
    try_files $uri =404;
}
location / {
    try_files $uri $uri/ /index.html;
}
```

Keep any backend proxy outside the SPA fallback. When hosting under a subpath, configure Vite's `base` and adjust the host's fallback accordingly. If a refresh produces a server 404, check that rewrite first. If API requests still target localhost, rebuild with the intended API URL.

## License

[MIT](./LICENSE)
