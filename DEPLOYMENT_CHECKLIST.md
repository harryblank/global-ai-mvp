# Deployment checklist

- [ ] Deploy the private GitHub repository to Render in Singapore.
- [ ] Set OPENAI_API_KEY as a Render secret.
- [ ] Set OPENAI_MODEL to a model enabled for the API account.
- [ ] Set GLOBAL_AI_ACCESS_TOKEN to a long random secret.
- [ ] Verify GET /healthz returns status ok.
- [ ] Verify POST /api/reply rejects missing or invalid bearer tokens.
- [ ] Test a reply using non-sensitive sample data.
- [ ] Complete security, privacy, and tenant-isolation work before production use.

The current MVP has no persistent database, customer accounts, multi-tenant authorization, billing, WhatsApp integration, or automatic message sending.
