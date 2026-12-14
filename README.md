# React + Vite

## Authentication setup

Dayboard starts new visitors with a Firebase anonymous account, so they can use and save tasks immediately. To preserve that guest data when they sign in later, enable both **Anonymous** and **Google** providers in Firebase Console under **Authentication > Sign-in method**. The account button in the sidebar, or at the top of the mobile view, links the anonymous account to Google.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Rotating routines

Choose **Rotating routine** when creating a task to define multiple named subtask lists. Routines always appear in **Today** and repeat daily. The active list remains unchanged until you complete the main task; on the next local day, the next list appears with its subtasks reset. Lists cycle back to the first after the last one.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
