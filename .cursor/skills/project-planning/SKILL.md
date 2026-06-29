---
name: project-planning
description: Plan and manage Linear work for this Excalidraw fork. Use when creating, updating, querying, or shaping Linear issues, projects, labels, milestones, or project plans for the Beeson Excalidraw team.
---

# Project Planning

## Linear Scope

All Linear interactions for this repository MUST be scoped to the authenticated Beeson Excalidraw team:

- Team name: `Beeson Excalidraw`
- Team key: `BEX`
- Team ID: `f23474e1-c2a9-4a39-a95d-288bf2d66615`

Do not create, update, query, or infer project state from other Linear teams, even if more teams are authenticated later. Pass `team: "BEX"` for issue queries and writes. Pass `setTeams: ["BEX"]` or `addTeams: ["BEX"]` for project writes. Pass `teamId: "f23474e1-c2a9-4a39-a95d-288bf2d66615"` when creating team-scoped issue labels.

If a Linear MCP tool does not support explicit team scoping, use it only for workspace metadata needed to complete a BEX-scoped action, and state that limitation in the final response.

## Planning Workflow

1. Confirm existing BEX context before writing:
   - List BEX issues when issue duplication is possible.
   - List BEX projects when project duplication is possible.
   - List BEX labels before creating labels.
2. Shape work into Linear-ready units:
   - Keep issue titles action-oriented and scoped.
   - Include context, scope, acceptance criteria, implementation notes, and verification.
   - Prefer priorities: `2` for high-impact correctness, `3` for standard implementation, `4` for polish or test-only work.
3. Use labels consistently:
   - `fork`
   - `feature`
   - `bug`
   - `test`
   - `ux`
   - `data-integrity`
   - `frames`
   - `presentation`
4. Keep project plans small enough to ship:
   - One project should have a clear demoable outcome.
   - Child issues should be independently reviewable.
   - Avoid mixing unrelated bug backlog with feature project tasks unless the user asks.

## Default Output

When reporting Linear planning changes, include:

- Team used: `BEX`
- Project created or updated, with identifier or URL if available
- Issues created or updated, grouped by project work and standalone backlog
- Any labels created
- Any MCP limitations or records that could not be created
