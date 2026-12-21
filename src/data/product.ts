export const PRODUCT = {
  name: "karsabase",
  version: "v0.1.1",
  license: "Apache-2.0",
  copyright: "Copyright 2026 Karsalabs",
  tagline: "Work with your AI agent on notes and boards kept safely on your computer.",
  subtitle:
    "karsabase organizes your notes, tasks, and visual boards inside a local folder. Turn on AI agent access when you want help, pick which folder it can use, and turn it off anytime.",
  // Update these URLs once the public repository & release tag are live.
  githubUrl: "https://github.com/ghifarizuhir/karsabase",
  // `/releases/latest` redirects to the newest published release, so the Download button never goes stale.
  releasesUrl: "https://github.com/ghifarizuhir/karsabase/releases/latest",
  issuesUrl: "https://github.com/ghifarizuhir/karsabase/issues",
  changelogUrl: "https://github.com/ghifarizuhir/karsabase/blob/master/CHANGELOG.md",
  localApiDocUrl: "https://github.com/ghifarizuhir/karsabase/blob/master/docs/LOCAL_API.md",
  securityDocUrl: "https://github.com/ghifarizuhir/karsabase/blob/master/SECURITY.md",
  licenseUrl: "https://github.com/ghifarizuhir/karsabase/blob/master/LICENSE",
  installer: {
    filename: "karsabase_0.1.1_x64-setup.exe",
    size: "4.71 MiB",
    platform: "Windows 10/11 (x64, NSIS)",
    sha256: "CA66E9F9E898B4093F38624209FB06C6C2D4A8B3527DC3A581F090E6F3B0B0A9",
    cliBinary: "karsabase-cli.exe",
  },
  localApiEndpoint: "http://127.0.0.1:31019",
} as const;

export interface DemoObject {
  id: string;
  title: string;
  type: "Spec" | "Task" | "ADR" | "Note";
  status: "Todo" | "In Progress" | "Approved" | "Done";
  priority: "High" | "Medium" | "Low";
  file: string;
  tags: string[];
  excerpt: string;
}

export const LAUNCH_DEMO_OBJECTS: DemoObject[] = [
  {
    id: "spec-1",
    title: "Q3 Project Plan",
    type: "Spec",
    status: "Approved",
    priority: "High",
    file: "Plans / Q3 Project Plan",
    tags: ["planning", "team"],
    excerpt: "Timeline, owners, and key goals stored in your shared folder.",
  },
  {
    id: "task-1",
    title: "Prepare Client Proposal",
    type: "Task",
    status: "In Progress",
    priority: "Medium",
    file: "Tasks / Client Proposal",
    tags: ["clients", "draft"],
    excerpt: "Pull meeting notes together and attach the project flowchart.",
  },
  {
    id: "adr-1",
    title: "Team Backup Guide",
    type: "ADR",
    status: "Approved",
    priority: "High",
    file: "Guides / Backup Guide",
    tags: ["backup", "safety"],
    excerpt: "How to copy your workspace folder to a USB drive or Dropbox.",
  },
  {
    id: "note-1",
    title: "AI Agent Checklist",
    type: "Note",
    status: "Done",
    priority: "Medium",
    file: "Notes / AI Agent Checklist",
    tags: ["ai", "safety"],
    excerpt: "Turn on AI access for one folder and review the activity log.",
  },
  {
    id: "task-2",
    title: "Product Launch Checklist",
    type: "Task",
    status: "Todo",
    priority: "High",
    file: "Tasks / Launch Checklist",
    tags: ["launch", "checklist"],
    excerpt: "Review final copy, assign owners, and share the finished deck.",
  },
];

export const MCP_TOOLS = [
  "list_spaces",
  "list_objects",
  "search_objects",
  "get_document",
  "create_document",
  "create_board",
  "update_document",
  "delete_object",
  "inspect_board",
  "mutate_board",
] as const;

export const CLI_SUBCOMMANDS = [
  { cmd: "status", desc: "Check Local API server & index health" },
  { cmd: "space", desc: "List or inspect linked folder spaces" },
  { cmd: "doc", desc: "Read, create, update, or search .md docs" },
  { cmd: "board", desc: "Inspect or mutate .kboard.json boards" },
  { cmd: "key", desc: "Manage scoped krt_ API keys" },
  { cmd: "mcp", desc: "Run the MCP stdio server for AI agents" },
] as const;
