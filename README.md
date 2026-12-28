# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## API configuration

Local development reads `VITE_API_URL=http://localhost:5000/api/v1` from `.env.development`. Production builds read `VITE_API_URL=https://crm-server-i0nz.onrender.com/api/v1` from `.env.production`; a production build fails unless the value is exactly that HTTPS API URL. Vercel environment variables override the file values, so set `VITE_API_URL` to the production URL in Vercel and redeploy after changing it. Do not put credentials or other secrets in `VITE_*` variables.

Run `npm run test:api-config` for frontend API configuration checks, `npm run test:cors` for local and deployed backend CORS checks, or `npm run test:production` for both. The production CORS checks require the Render backend to be reachable.
