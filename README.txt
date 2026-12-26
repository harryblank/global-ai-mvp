GLOBAL AI — CUSTOMER OPERATIONS MVP

FILES
- index.html: customer support draft interface
- server.js: Node.js web server, health endpoint, protected AI reply endpoint
- package.json: Node runtime configuration
- render.yaml: Render Free plan deployment blueprint, Singapore region
- manifest.webmanifest and sw.js: basic installable web app shell
- icon.svg: vector icon
- DEPLOYMENT_CHECKLIST.md and PILOT_OFFER.md: handoff documentation

DEPLOY
1. Connect this private GitHub repository to Render using Git Deployment Credentials.
2. Create a Render web service from this repository using Node runtime, npm install, npm start, and /healthz health check. Region Singapore, Free plan.
3. Set OPENAI_API_KEY, OPENAI_MODEL, and GLOBAL_AI_ACCESS_TOKEN as server-side environment variables in Render. Never put API secrets in browser code or GitHub.
4. Verify /healthz and test the protected /api/reply endpoint with fictional data.

CURRENT SCOPE
The MVP drafts customer replies for human review. It does not send messages automatically. No WhatsApp/email integration, persistent database, customer sign-in, multi-tenant authorization, billing, or production-grade security is configured. Do not process sensitive customer data until authentication, workspace isolation, data retention, monitoring, and security review are implemented.
