# GitHub Profile README Generator — Engineering Task List (Convex)

## Phase 1 — Foundation

### Task 1: Project Setup

- Initialize Next.js project (App Router)
- Install TailwindCSS
- Initialize Convex project
- Configure environment variables
- Configure deployment environments

### Task 2: Authentication

- Configure GitHub OAuth login
- Implement login/logout flow
- After login, upsert user into Convex database
- Encrypt and securely store GitHub access token

### Task 3: Convex Schema

- Create tables: users, profiles, generations, publishLogs
- Create indexes:
  - users.by_githubId
  - users.by_username
  - profiles.by_userId
  - generations.by_userId_createdAt

---

## Phase 2 — GitHub Integration

### Task 4: GitHub Facts Extractor

- Fetch user profile data
- Fetch pinned repositories via GraphQL
- Fetch repository languages
- Fetch repository topics and descriptions
- Normalize into structured facts_json

### Task 5: Store Facts

- Save facts_json in generations table
- Associate generation with userId

---

## Phase 3 — README Builder

### Task 6: Block Schema

- Define block structure
- Create default blocks per selected style
- Store blocks_json inside profiles table

### Task 7: Markdown Renderer

- Convert blocks_json → markdown output
- Validate GitHub-compatible markdown
- Compute README score
- Save generated markdown to Convex

---

## Phase 4 — Editor Interface

### Task 8: Builder UI

- Implement block list sidebar
- Add drag-and-drop reordering
- Add block enable/disable toggle
- Add regenerate block button
- Add lock block toggle
- Save changes to Convex

### Task 9: Live Preview

- Implement markdown preview panel
- Sync preview with editor updates
- Display README score and suggestions

---

## Phase 5 — Export

### Task 10: Export Features

- Copy markdown to clipboard
- Download README.md file
- Maintain generation history using generations table

---

## Phase 6 — Publish to GitHub

### Task 11: Repository Detection

- Check whether `username/username` repository exists
- Create repository if missing

### Task 12: Commit README

- Upload README.md using GitHub contents API
- Update README if already exists
- Store commit result inside publishLogs

---

## Phase 7 — Optimization and Security

### Task 13: Performance Optimization

- Cache GitHub API responses
- Optimize markdown rendering
- Add loading skeleton UI

### Task 14: Security

- Encrypt GitHub tokens before storage
- Add API rate-limit protection
- Secure OAuth flow against CSRF

---

## Deployment Tasks

- Deploy frontend to Vercel
- Deploy Convex backend
- Configure GitHub OAuth production credentials
- Configure environment secrets

---

## Post-Launch Tasks

- Add analytics tracking
- Add subscription and premium features
- Add template marketplace
- Add team collaboration features
