---
name: Wouter link hooks
description: Correct way to create navigation links in the NEXIV app using wouter
---

## Rule
wouter does NOT export `useLink`. Use the `<Link to="...">` component for all navigation links.

**Why:** `useLink` is a React Native / react-navigation API, not wouter. Importing it causes a runtime error.

**How to apply:** Whenever you need a navigation anchor, import `Link` from `wouter` and render `<Link to="/path">`.
