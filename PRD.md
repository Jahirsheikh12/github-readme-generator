# GitHub Profile README Generator — Product Requirements Document (Convex Version)

## 1. Product Overview

The GitHub Profile README Generator is a web application that enables developers to automatically generate, edit, preview, and publish a professional GitHub Profile README using real GitHub profile and repository data.
The application connects to the user's GitHub account, extracts profile information and pinned repositories, generates structured README content using modular blocks, and optionally publishes the README directly to the user's `username/username` repository.

---

## 2. Goals

### Primary Goals

- Automatically generate high-quality GitHub profile README files
- Provide block-based customization and editing
- Provide GitHub-accurate markdown preview
- Enable one-click publishing to GitHub profile repository

### Secondary Goals

- Provide AI-assisted intro and section generation
- Provide repository-based project summaries
- Provide README quality scoring and improvement suggestions

---

## 3. Target Users

- Students building developer portfolios
- Open-source contributors
- Indie hackers and SaaS founders
- Job-seeking developers
- Professional developers improving GitHub presence

---

## 4. Key Features

### 4.1 Authentication

- GitHub OAuth login
- Secure encrypted storage of GitHub access tokens
- Logout functionality

### 4.2 GitHub Data Extraction

System fetches:

- Username
- Avatar
- Bio
- Followers count
- Pinned repositories (GraphQL)
- Repository languages
- Repository descriptions
- Repository topics

Data is normalized into structured `facts_json`.

### 4.3 README Builder (Block System)

README content is composed using modular blocks:

Blocks:

- Header block
- About block
- Tech stack block
- Featured projects block
- Stats block
- Links block
- Custom markdown block

Each block contains:

- enabled
- variant
- editable content
- locked flag

### 4.4 Live Editor

- Drag-and-drop block reordering
- Block enable/disable toggle
- Inline editing
- Regenerate block button
- Lock block toggle

### 4.5 Live Markdown Preview

- GitHub-style markdown rendering
- Real-time preview updates

### 4.6 README Export

- Copy to clipboard
- Download README.md file

### 4.7 One-Click Publish

- Detect if `username/username` repository exists
- Create repository if missing
- Commit README.md
- Update README.md if already present

### 4.8 README Score System

- Detect missing sections
- Provide improvement suggestions
- Display README quality score

---

## 5. Functional Requirements

- Users must be able to authenticate via GitHub
- Users must be able to generate README using GitHub data
- Users must be able to edit blocks before export
- Users must be able to preview README before publishing
- Users must be able to publish README to GitHub

---

## 6. Non-Functional Requirements

- Page load time < 2 seconds
- README generation time < 5 seconds
- Secure encrypted token storage
- Scalable serverless architecture
- Markdown rendering must match GitHub behavior

---

## 7. Technology Stack

Frontend:

- Next.js (App Router)
- TailwindCSS
- react-markdown

Backend:

- Next.js Route Handlers
- Convex (database + serverless backend)

Authentication:

- GitHub OAuth (NextAuth or custom OAuth)

External APIs:

- GitHub REST API
- GitHub GraphQL API

---

## 8. Data Model (Convex Tables)

### users

- githubId: string
- username: string
- name?: string
- avatarUrl?: string
- email?: string
- bio?: string
- accessTokenEnc: string
- createdAt: number
- updatedAt: number

### profiles

- userId: Id<"users">
- selectedStyle: string
- blocks: Block[]
- lastGeneratedMd?: string
- lastScore?: number
- updatedAt: number

### generations

- userId: Id<"users">
- facts: object
- generatedMd: string
- score?: number
- createdAt: number

### publishLogs (optional)

- userId: Id<"users">
- status: string
- commitSha?: string
- error?: string
- createdAt: number

---

## 9. Success Metrics

- README generations per user
- Publish conversion rate
- User retention rate
- Daily active users
- README score improvements over time

---

## 10. Future Enhancements

- Dynamic sections (recent activity, blog posts)
- GitHub Actions auto-update workflows
- Team templates
- Brand-customized templates
- Public template marketplace
