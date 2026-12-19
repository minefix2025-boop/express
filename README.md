# Express Movies API

A simple Express.js API containing information about five films. It can run locally or as a Netlify Function.

## Install

```bash
npm install
```

## Run locally

```bash
npm start
```

Open `http://localhost:7777`.

## Endpoints

- `GET /` — API information
- `GET /films` — list all five films
- `GET /films/:id` — get one film by ID
- `GET /health` — health check

## Deploy to Netlify

Import this GitHub repository into Netlify. Netlify will install the dependencies and deploy the function using the settings in `netlify.toml`.

After deployment, the endpoints are available at `/films`, `/films/1`, and `/health` on your Netlify site.
