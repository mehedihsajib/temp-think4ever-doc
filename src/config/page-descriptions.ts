/**
 * Search-result descriptions for pages whose first paragraph can't be used
 * (no intro paragraph, or one that repeats another page). Keyed by docs path.
 * Every other page uses its own first paragraph automatically.
 */
export const pageDescriptions: Record<string, string> = {
  // The page's first paragraph repeats the Introduction; this is its second paragraph.
  "dev/developer_mode":
    "Think4Ever Developer Mode helps you transform ideas, requirements, and concepts into functional software faster and more efficiently.",
  // The page has no intro paragraph, so this was written for it.
  "dev/vs_code_integration":
    "Connect your Think4Ever project to VS Code: install the extension from the .vsix file, open your project files, and fix common issues if VS Code does not open.",
};
