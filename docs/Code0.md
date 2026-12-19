# Code0 development worksheet

These are proposed tasks. Record only work you actually perform. For each task record your prompt, what Code0 suggested, what you accepted or changed, the checks you ran yourself, the observed result and commit.

## 1. Validate the search pipeline

Trace client/src/main.jsx through server/app.js to server/search.js. Explain why “I want to build a mobile app for food donation” selects poor keywords. Add an editable two-keyword preview before submission. Keep server validation authoritative. Test the original sentence, a manual correction to “food donation”, an empty override and malformed input. Show the diff and explain the validation.

## 2. Compare revisions

Add a comparison view for exactly two saved reports in History. Show both idea texts, shared and unique repository links, and their top scores. Explain that scores use different result sets. Handle empty results, mobile widths and selection limits. Test the set comparison with overlapping URLs. Keep browser isolation intact.

## 3. Improve reliability

Review the optional save flow. Add a test where db.create throws after a successful GitHub search. Verify HTTP 200, saved false, preserved matches and no new cookie. Make the frontend indicate the failed save clearly. Report changes and actual test results.

## 4. Verify the database

Add an opt-in integration test against an isolated temporary MongoDB instance. Check opt-in save, sorting, second-browser isolation and expiration index configuration. Never connect to the production database for tests. Explain the difference between this test and the mock store test.
