"use client";

import type { ToolInvocation } from "ai";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToolInvocationMessageProps {
  toolInvocation: ToolInvocation;
}

interface ToolLabel {
  verb: string;
  path?: string;
  newPath?: string;
}

// Maps a tool call to a human-readable verb. Uses past tense once the call has
// finished (state === "result") and present-continuous while it is still running.
function getToolLabel(toolInvocation: ToolInvocation): ToolLabel {
  const { toolName, state } = toolInvocation;
  const args = (toolInvocation.args ?? {}) as {
    command?: string;
    path?: string;
    new_path?: string;
  };
  const done = state === "result";
  const path = stripLeadingSlash(args.path);
  const newPath = stripLeadingSlash(args.new_path);

  if (toolName === "str_replace_editor") {
    switch (args.command) {
      case "create":
        return { verb: done ? "Created" : "Creating", path };
      case "str_replace":
      case "insert":
        return { verb: done ? "Edited" : "Editing", path };
      case "view":
        return { verb: done ? "Viewed" : "Viewing", path };
      case "undo_edit":
        return { verb: done ? "Undid changes to" : "Undoing changes to", path };
    }
  }

  if (toolName === "file_manager") {
    switch (args.command) {
      case "delete":
        return { verb: done ? "Deleted" : "Deleting", path };
      case "rename":
        return { verb: done ? "Renamed" : "Renaming", path, newPath };
    }
  }

  // Unknown tool or command (or args not yet streamed): fall back to the raw name.
  return { verb: toolName };
}

function stripLeadingSlash(path?: string): string | undefined {
  if (!path) return undefined;
  return path.replace(/^\/+/, "");
}

export function ToolInvocationMessage({
  toolInvocation,
}: ToolInvocationMessageProps) {
  const done = toolInvocation.state === "result";
  const { verb, path, newPath } = getToolLabel(toolInvocation);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
      {done ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{verb}</span>
      {path && (
        <span className="font-mono text-neutral-900">
          {path}
          {newPath && (
            <>
              <span className="text-neutral-400"> → </span>
              {newPath}
            </>
          )}
        </span>
      )}
    </div>
  );
}
