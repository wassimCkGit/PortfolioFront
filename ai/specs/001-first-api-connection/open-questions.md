# First API Connection Open Questions

## Questions Requiring Confirmation

1. Should the frontend development runtime remain on the current ngrok-based redirect URI, or is the intended local flow `https://localhost:4200` for both the Angular app and OIDC redirect?
2. Does the backend expect a bearer token on `/api/me` in every non-mock scenario, or are there environments where cookie/session authentication is used instead?
3. Which origins are currently allowed by backend CORS for local frontend development:
   - `http://localhost:4200`
   - `https://localhost:4200`
   - the current ngrok domain
4. Is the backend development certificate already trusted on the target developer machines, or should certificate trust setup be documented separately?
5. Should the first API precedent remain button-triggered only, or is automatic load on page entry expected for future sections?
6. Is the anonymous claim object shape stable enough to treat as `{ type: string; value: string }`, or can the backend rename those keys?
