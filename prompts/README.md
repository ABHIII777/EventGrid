# Opencode (DeepSeek) — AI Prompt Log

Prompts used with the coding assistant for the **branch-by-branch merge workflow** and the **follow-up work through Dockerization**. Later interview-prep discussion is intentionally left out.

The prompts below are the instructions given during the session; short approval prompts are listed where they drove the workflow.

---

## 1. Branch merge & release workflow

**Workflow prompt (merge phase):**

> Commit each feature on its own branch. Then, for every branch: create the branch, commit only that feature's files, push the feature branch to GitHub, merge it into `main`, tell me the branch is done, and wait for my approval before pushing `main`. After approval, push `main` and move on to the next branch. Keep all feature branches on GitHub.
>
> Every commit must follow the required format: a descriptive subject, a body, a blank line, then both AI co-author trailers:
>
> ```
> Co-authored-by: Gemini <AI@users.noreply.github.com>
> Co-authored-by: OpenCode <AI@users.noreply.github.com>
> ```

**Approval prompt used after each merge:**

> push and proceed

**What it produced:** the 12 planned feature branches (`feature/database-schema` through `feature/user-profile`), TDD commit pairs for the backend features, merge commits on `main` for each branch, and every feature branch pushed to GitHub while `main` was held for approval after each merge.

---

## 2. Events page — filter directory layout

**Prompt:**

> In the events page, the filter directory. Can you spot the structoring mismatch like the way each component is placed ?

**Follow-up prompt:**

> Both

Meaning: apply both the 12-column grid restructure and the visible field labels.

**What it produced:** `fix/events-filter-layout` — every filter control became a direct grid child on a 12-column desktop layout, price and date ranges got equal widths, and all seven fields received labels matching the admin form.

---

## 3. README architecture badge

**Prompt:**

> [![Architecture diagram] (https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/abhiii777/eventgrid?utm_source=readme&utm_medium=badge)
> Get this in our readme file real quick

**What it produced:** the linked GitDiagram badge under the README title (`docs/readme-architecture-badge`).

---

## 4. Full architecture diagram in the README

**Prompt:**

> Can you make this entire diagram and add the picture of it in our readme

**What it produced:** `docs/architecture.png` (rendered from the GitDiagram Mermaid source), `docs/architecture.mmd` as the editable source, and an **Architecture** section in the README linking the picture to the full-size file (`docs/readme-architecture-image`).

---

## 5. Move the database to Docker

**Prompt:**

> Let's move our database to docker.

**What it produced:** `chore/docker-postgres` — a PostgreSQL 18 container via `docker-compose.yml` on host port `5433`, a persistent named volume, a healthcheck, an init script that creates `eventgrid_test`, updated backend defaults / `.env.example` / README, existing local data dumped and restored into the container, and the full test suite re-run against it (24/24 passing).

---

## Snapshot at the end of this scope

- 12 feature branches plus the follow-up branches (`fix/events-filter-layout`, `docs/readme-architecture-badge`, `docs/readme-architecture-image`, `chore/docker-postgres`) pushed to GitHub.
- PostgreSQL running in Docker with both `eventgrid` and `eventgrid_test`.
- Backend tests: 24/24 passing against the container.
- Local `main` still held for the next explicit push approval.
