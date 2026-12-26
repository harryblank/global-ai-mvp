# Deployment handoff

## Render connection
The repository is private. Before deployment, connect GitHub to Render under Account Settings → Git Deployment Credentials and grant access to this repository:
https://dashboard.render.com/u/settings#account-security

Then create a Node.js Web Service from https://github.com/harryblank/global-ai-mvp using:
- Branch: main
- Region: Singapore
- Plan: Free
- Build command: npm install
- Start command: npm start
- Health check: /healthz

## Required server-side environment variables
- OPENAI_API_KEY — create and store only in Render environment settings.
- OPENAI_MODEL — a model available to the API account, for example gpt-4.1-mini if enabled.
- GLOBAL_AI_ACCESS_TOKEN — generate a long random token and store only in Render environment settings.

Do not paste secrets into chat, source files, or GitHub. After deployment, verify /healthz and test the protected API with fictional sample data.

## Limitations
This is an early staging MVP, not production-ready. It lacks user authentication, tenant isolation, persistent storage, billing, WhatsApp/email integrations, audit logging, and comprehensive abuse controls.
