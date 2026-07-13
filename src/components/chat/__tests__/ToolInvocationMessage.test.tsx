import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import type { ToolInvocation } from "ai";
import { ToolInvocationMessage } from "../ToolInvocationMessage";

afterEach(() => {
  cleanup();
});

function makeTool(overrides: Partial<ToolInvocation> = {}): ToolInvocation {
  return {
    state: "call",
    toolCallId: "call-1",
    toolName: "str_replace_editor",
    args: {},
    ...overrides,
  } as ToolInvocation;
}

test("ToolInvocationMessage shows 'Creating' with filename while a create is pending", () => {
  render(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        toolName: "str_replace_editor",
        state: "call",
        args: { command: "create", path: "App.jsx" },
      })}
    />
  );

  expect(screen.getByText("Creating")).toBeDefined();
  expect(screen.getByText("App.jsx")).toBeDefined();
});

test("ToolInvocationMessage shows 'Created' with green dot and no spinner when a create finishes", () => {
  const { container } = render(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        toolName: "str_replace_editor",
        state: "result",
        args: { command: "create", path: "App.jsx" },
        result: "File created.",
      } as Partial<ToolInvocation>)}
    />
  );

  expect(screen.getByText("Created")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

test("ToolInvocationMessage shows 'Editing'/'Edited' for str_replace", () => {
  const { rerender } = render(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        state: "call",
        args: { command: "str_replace", path: "Card.jsx" },
      })}
    />
  );
  expect(screen.getByText("Editing")).toBeDefined();

  rerender(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        state: "result",
        args: { command: "str_replace", path: "Card.jsx" },
        result: "ok",
      } as Partial<ToolInvocation>)}
    />
  );
  expect(screen.getByText("Edited")).toBeDefined();
});

test("ToolInvocationMessage shows 'Editing' for insert", () => {
  render(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        state: "call",
        args: { command: "insert", path: "Card.jsx" },
      })}
    />
  );
  expect(screen.getByText("Editing")).toBeDefined();
  expect(screen.getByText("Card.jsx")).toBeDefined();
});

test("ToolInvocationMessage shows 'Viewing'/'Viewed' for view", () => {
  const { rerender } = render(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        state: "call",
        args: { command: "view", path: "App.jsx" },
      })}
    />
  );
  expect(screen.getByText("Viewing")).toBeDefined();

  rerender(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        state: "result",
        args: { command: "view", path: "App.jsx" },
        result: "contents",
      } as Partial<ToolInvocation>)}
    />
  );
  expect(screen.getByText("Viewed")).toBeDefined();
});

test("ToolInvocationMessage shows 'Deleting'/'Deleted' for file_manager delete", () => {
  const { rerender } = render(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        toolName: "file_manager",
        state: "call",
        args: { command: "delete", path: "old.tsx" },
      })}
    />
  );
  expect(screen.getByText("Deleting")).toBeDefined();
  expect(screen.getByText("old.tsx")).toBeDefined();

  rerender(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        toolName: "file_manager",
        state: "result",
        args: { command: "delete", path: "old.tsx" },
        result: "ok",
      } as Partial<ToolInvocation>)}
    />
  );
  expect(screen.getByText("Deleted")).toBeDefined();
});

test("ToolInvocationMessage shows both paths for a file_manager rename", () => {
  render(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        toolName: "file_manager",
        state: "result",
        args: { command: "rename", path: "old.tsx", new_path: "new.tsx" },
        result: "ok",
      } as Partial<ToolInvocation>)}
    />
  );

  expect(screen.getByText("Renamed")).toBeDefined();
  expect(screen.getByText(/old\.tsx/)).toBeDefined();
  expect(screen.getByText(/new\.tsx/)).toBeDefined();
});

test("ToolInvocationMessage strips a leading slash from the displayed path", () => {
  render(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        state: "call",
        args: { command: "create", path: "/App.jsx" },
      })}
    />
  );

  expect(screen.getByText("App.jsx")).toBeDefined();
  expect(screen.queryByText("/App.jsx")).toBeNull();
});

test("ToolInvocationMessage renders a spinner while pending", () => {
  const { container } = render(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        state: "call",
        args: { command: "create", path: "App.jsx" },
      })}
    />
  );

  expect(container.querySelector(".animate-spin")).not.toBeNull();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("ToolInvocationMessage falls back to the raw tool name for an unknown tool", () => {
  render(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        toolName: "some_future_tool",
        state: "call",
        args: { command: "frobnicate", path: "App.jsx" },
      })}
    />
  );

  expect(screen.getByText("some_future_tool")).toBeDefined();
});

test("ToolInvocationMessage renders without throwing when args are missing (partial stream)", () => {
  const { container } = render(
    <ToolInvocationMessage
      toolInvocation={makeTool({
        toolName: "str_replace_editor",
        state: "partial-call",
        args: undefined,
      } as Partial<ToolInvocation>)}
    />
  );

  // No verb/path is derivable yet, so it falls back to the raw tool name.
  expect(screen.getByText("str_replace_editor")).toBeDefined();
  expect(container.querySelector(".animate-spin")).not.toBeNull();
});
