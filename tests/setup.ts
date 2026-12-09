// src/schemas/env.ts parses these on import; tests never reach the real services.
process.env.VITE_API_URL ??= 'https://api.test';
process.env.VITE_POSTHOG_PROJECT_TOKEN ??= 'phc_test';
process.env.VITE_POSTHOG_HOST ??= 'https://posthog.test';
