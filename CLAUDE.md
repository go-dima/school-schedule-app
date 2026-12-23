# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a school schedule management application for elementary school (grades 1-6) built for Hebrew users with RTL (right-to-left) display. The application allows students to view and select classes from a weekly schedule displayed in table format.

## Tech Stack

- **Frontend**: React + TypeScript with Vite for packaging
- **UI Components**: Ant Design (antd)
- **Database**: Supabase for data storage and authentication
- **Development Tools**: Storybook for component development
- **Testing**: Unit tests for business logic
- **Visual regression**: `npm run test:visual` (Playwright in Docker). Run before and after refactors.

## Architecture Principles

- Use React hooks for state management and side effects
- Implement API layer for Supabase backend communication
- Use context providers for global state and authentication management
- Separate concerns: components, hooks, utilities, and dedicated service layer
- Keep business logic in service layer (not components) for future backend migration
- RTL layout support for Hebrew interface
- Import antd through `src/primitives` (`import { BottomSheet } from "@/primitives";`), never `antd` directly or `primitives` by a relative path (lint-enforced; see `docs/adr/0004-ui-primitives-layer.md`); domain pieces built on it go in `src/elements`
- Responsive layout uses container queries: a component queries its own root (`container: <name> / inline-size`), a page queries the shell's `content` container; `@media` width rules only in the shell (stylelint-enforced; see `docs/adr/0005-responsive-container-queries.md`)

### Page folders (desktop + mobile)

A page with both a desktop and a mobile view (UI Mode, see `docs/adr/0001-device-based-ui-mode.md`) gets its own folder, `src/pages/<pageName>/`, holding:

- the desktop page and the mobile page (`<Page>.tsx`, `Mobile<Page>.tsx`);
- the page's controller hook (`use<Page>Controller.ts`, with its tests): the state and actions both views render from, so no logic is duplicated between them;
- components used only by that page.

Shared components stay in `src/components/` and app-wide hooks in `src/hooks/`. Pages with a single view stay flat in `src/pages/`. Example: `src/pages/pendingApprovals/`.

## User Roles & Authentication

- **Authentication**: Supabase built-in auth with email/password and OAuth (Google)
- **Approval System**: New signups require admin approval before login
- **Multi-role Users**: Same user can act as parent, teacher, or admin with role switching

### Role Permissions

- **Admin**: Edit time slots, manage classes, approve signups, modify user roles
- **Parent**: View/modify child's schedule
- **Child**: View own schedule
- **Staff**: View/modify classes and schedules

## Key Features

- Weekly schedule table (Sunday-Thursday learning days)
- Class selection with conflict detection via drawer interface
- Class management (create, edit, delete)
- Pending approval management for new users
- Time slot customization (admin only)

## Schedule Structure

- **Days**: Sunday to Thursday (Friday-Saturday are weekends)
- **Display**: Table format with days as columns, time slots as rows
- **Classes**: Each has title, description, teacher, time slot, grade, and unique ID
- **Interaction**: Click class to open drawer with same time slot options

## Development Notes

- Schedule interface is in Hebrew with RTL display
- Pre-defined time slots customizable by admin
- Drawer opens from left side for class details
- Extensive documentation required for usage and local development

## Agent skills

### Issue tracker

Issues live in GitHub Issues (`go-dima/school-schedule-app`). See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: `CONTEXT.md` at repo root + `docs/adr/`. See `docs/agents/domain.md`.
