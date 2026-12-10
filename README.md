# FinWise AI

A responsive personal finance dashboard built with React, Vite, Tailwind CSS, React Router, Recharts, and Lucide icons. It includes a dashboard, transaction manager, budget planner, savings goals, investment overview, reports, settings, and a sample-data financial advisor.

## Getting started

```bash
npm install
npm run dev
```

Run the production build and linter with:

```bash
npm run build
npm run lint
```

## Deploying to GitHub Pages

The GitHub Actions workflow builds and deploys the app when changes are pushed to `main`. In the repository settings, open **Pages** and set the build and deployment source to **GitHub Actions**. The workflow automatically uses the repository path for project pages, and client-side routes use hash URLs so they work on static hosting.

## Demo behavior

Transactions, budgets, savings goals, and advisor conversation history are saved in the browser's `localStorage`. Use **Settings → Reset sample data** to restore the initial examples.

The advisor is a UI prototype: its responses use the sample transaction data and simple local rules. It does not connect to an AI model, a bank, or an investment account. Investment values are illustrative examples, not live portfolio data or financial advice.
