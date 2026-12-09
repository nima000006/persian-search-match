# Verification
- Build and TypeScript check passed with Node 24.22.3.
- Node test runner: 43/43 passed (31 synthetic table queries, 11 original highlight slices, 1 separate normalization case).
- Playwright with Chromium 158.0.8127.0: 6/6 check groups across desktop 1280px and touch-emulated mobile 360px. Verified the standalone HTML opens with networking disabled, the page has no horizontal overflow, the mobile table scroll is contained, text aliases highlight the unmodified displayed values, IDs require exact matches and preserve leading zeroes, and no-result and clear actions behave properly. No runtime exceptions or HTTP requests observed.
- Not run on a physical phone, Safari/Firefox, a screen reader, or actual F-Student records.
