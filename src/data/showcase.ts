import type { ScIconName } from "../components/showcase/icons";

export interface DemoType {
  id: string;
  name: string;
  plural: string;
  color: string;
  icon: ScIconName;
}

export const DEMO_TYPES: DemoType[] = [
  { id: "spec", name: "Spec", plural: "Specs", color: "#a78bfa", icon: "file-text" },
  { id: "task", name: "Task", plural: "Tasks", color: "#4ade80", icon: "check-square" },
  { id: "note", name: "Note", plural: "Notes", color: "#fbbf24", icon: "sticky-note" },
  { id: "adr", name: "ADR", plural: "ADRs", color: "#60a5fa", icon: "scale" },
];

export const DEMO_STATUSES = ["Todo", "In Progress", "Approved", "Done"] as const;
export type DemoStatus = (typeof DEMO_STATUSES)[number];

export const DEMO_PRIORITIES = ["Low", "Medium", "High"] as const;
export type DemoPriority = (typeof DEMO_PRIORITIES)[number];

export interface DemoObject {
  id: string;
  title: string;
  typeId: string;
  status: DemoStatus;
  priority: DemoPriority;
  due: string;
  file: string;
  tags: string[];
  excerpt: string;
}

/** Objects from the `samples/launch-demo` workspace that ships with the app repo. */
export const DEMO_OBJECTS: DemoObject[] = [
  {
    id: "spec-1",
    title: "Local-First Sync Architecture",
    typeId: "spec",
    status: "Approved",
    priority: "High",
    due: "2026-12-22",
    file: "specs/local-first-architecture.md",
    tags: ["architecture", "local-first"],
    excerpt: "Plain files on disk as the source of truth, SQLite as a fast rebuildable index.",
  },
  {
    id: "task-1",
    title: "Ship v0.1.0 Release Checklist",
    typeId: "task",
    status: "In Progress",
    priority: "High",
    due: "2026-12-21",
    file: "tasks/launch-checklist.md",
    tags: ["launch", "v0.1.0"],
    excerpt: "Align versions, run checks, build the installer, and record the SHA-256 checksum.",
  },
  {
    id: "task-2",
    title: "Build Landing Page & Hero Loop",
    typeId: "task",
    status: "Todo",
    priority: "Medium",
    due: "2026-12-24",
    file: "tasks/landing-page.md",
    tags: ["marketing", "landing"],
    excerpt: "Highlight the four pillars: folders, views, diagrams and boards, scoped AI access.",
  },
  {
    id: "note-1",
    title: "MCP Agent Demo Scenario",
    typeId: "note",
    status: "Done",
    priority: "Medium",
    due: "2026-12-18",
    file: "notes/mcp-agent-workflow.md",
    tags: ["mcp", "ai", "demo"],
    excerpt: "Show an AI agent working safely inside a scoped space with an audit log.",
  },
  {
    id: "adr-1",
    title: "ADR-001: Plain Files as Source of Truth",
    typeId: "adr",
    status: "Approved",
    priority: "High",
    due: "2026-12-16",
    file: "decisions/adr-001-plain-files.md",
    tags: ["adr", "storage"],
    excerpt: "Markdown with verbatim frontmatter and canonical board JSON keep diffs clean.",
  },
  {
    id: "task-3",
    title: "Prepare Client Proposal",
    typeId: "task",
    status: "In Progress",
    priority: "Medium",
    due: "2026-12-26",
    file: "tasks/client-proposal.md",
    tags: ["clients", "draft"],
    excerpt: "Pull meeting notes together and attach the project flowchart.",
  },
  {
    id: "task-4",
    title: "Publish v0.2 Roadmap",
    typeId: "task",
    status: "Todo",
    priority: "Low",
    due: "2027-01-09",
    file: "tasks/roadmap-v0.2.md",
    tags: ["planning", "roadmap"],
    excerpt: "Collect community requests and group them into themes for the next release.",
  },
  {
    id: "task-5",
    title: "Record Demo Walkthrough",
    typeId: "task",
    status: "Done",
    priority: "Low",
    due: "2026-12-15",
    file: "tasks/demo-walkthrough.md",
    tags: ["video", "docs"],
    excerpt: "Capture the three-step story: choose a folder, switch views, turn on AI only if needed.",
  },
];

/** Markdown files shown in the linked-folder (auto-updating folder) preview. */
export interface DemoFile {
  path: string;
  content: string;
}

export const SYNC_FOLDER = "launch-demo";

export const SYNC_FILES: DemoFile[] = [
  {
    path: "tasks/launch-checklist.md",
    content: `---
title: "Ship v0.1.0 Release Checklist"
type: "Task"
status: "In Progress"
priority: "High"
tags: ["launch", "v0.1.0"]
---

# Ship v0.1.0 Release Checklist

- [x] Align version to \`0.1.0\` across app manifests
- [x] Update README, CHANGELOG, and issue templates
- [ ] Run full Rust checks on the host toolchain
- [ ] Build Windows installer and record SHA-256
- [ ] Complete a fresh-install smoke test

Ship it only when every box above is checked.
`,
  },
  {
    path: "specs/local-first-architecture.md",
    content: `---
title: "Local-First Sync Architecture"
type: "Spec"
status: "Approved"
priority: "High"
tags: ["architecture", "local-first"]
---

# Local-First Sync Architecture

Every Linked Folder Space keeps **plain files on disk** as the source of truth and uses SQLite (WAL + FTS5) as a fast, rebuildable local index.

## Guarantees

- [x] Frontmatter preserved verbatim on save
- [x] Conflict detection via SHA-256 \`file_hash\`
- [x] Path-jail validation rejects symlink escapes
- [ ] Viewport state stays in SQLite so \`.kboard.json\` diffs stay clean
`,
  },
  {
    path: "notes/mcp-agent-workflow.md",
    content: `---
title: "MCP Agent Demo Scenario"
type: "Note"
status: "In Progress"
priority: "Medium"
tags: ["mcp", "ai", "demo"]
---

# MCP Agent Demo Scenario

Show an AI agent working safely inside a **scoped** space:

1. Turn on the Local API in Settings and approve a \`read_write\` key for this folder only.
2. Ask the agent to summarize the architecture spec.
3. Watch the change appear live in karsabase and on disk as plain Markdown.
4. Open the Audit Log to review every agent action.
`,
  },
  {
    path: "decisions/adr-001-plain-files.md",
    content: `---
title: "ADR-001: Plain Files as Source of Truth"
type: "ADR"
status: "Approved"
priority: "High"
tags: ["adr", "storage"]
---

# ADR-001: Plain Files as Source of Truth

## Context

Cloud note apps lock knowledge into proprietary formats. We want files anyone can inspect, back up, and edit anywhere.

## Decision

Keep documents as standard Markdown with verbatim frontmatter, and boards as canonical \`.kboard.json\` with viewport state stored in SQLite.

## Consequences

- Zero lock-in and clean \`git diff\` history.
- External edits sync automatically through the filesystem watcher.
`,
  },
];
