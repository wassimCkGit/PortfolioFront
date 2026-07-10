# First API Connection Validation Checklist

## Manual Validation

- Start the frontend and backend locally.
- Open `/app/overview`.
- Verify the page shows a visible API trigger button.
- Activate the button and verify a loading state appears immediately.
- Verify a successful response renders `isAuthenticated`, `authenticationType`, `name`, and a readable claim list when the backend is reachable and authentication is valid.
- Verify the UI shows a safe error message when:
  - the backend is stopped
  - the token is missing or rejected
  - the browser blocks the call due to CORS or certificate issues
- Verify the button remains keyboard accessible and focus-visible.
- Verify the page remains usable on narrow screens.

## Automated Validation

- Unit test the API service request URL composition.
- Unit test Overview state transitions for success.
- Unit test Overview state transitions for failure.
- Unit test that loading feedback appears during an in-flight request.
- Run `npm run build`.
- Run `npm test`.
