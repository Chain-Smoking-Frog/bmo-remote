// The rules the right and middle buttons follow (docs/remote.md, 「The terminal interface」).
import { expect, test } from "bun:test";

import { cellRun, comparableText, decideMiddleClick, extendSelection } from "../app/domain/remote/terminal-mouse";

// Cells 4 up to 8 of row 1, in a terminal 10 wide.
const selection = { start: { x: 4, y: 1 }, end: { x: 8, y: 1 } };

test("the end nearer the pressed cell moves there, the cell held in the selection", () => {
  expect(extendSelection(selection, { column: 1, row: 1 }, 10)).toEqual({ column: 1, row: 1, length: 7 });
  expect(extendSelection(selection, { column: 9, row: 1 }, 10)).toEqual({ column: 4, row: 1, length: 6 });
  expect(extendSelection(selection, { column: 5, row: 1 }, 10)).toEqual({ column: 5, row: 1, length: 3 });
  expect(extendSelection(selection, { column: 6, row: 1 }, 10)).toEqual({ column: 4, row: 1, length: 3 });
});

test("a run over several rows counts every cell between its ends", () => {
  expect(extendSelection(selection, { column: 2, row: 3 }, 10)).toEqual({ column: 4, row: 1, length: 19 });
  expect(extendSelection(selection, { column: 2, row: 0 }, 10)).toEqual({ column: 2, row: 0, length: 16 });
  expect(cellRun(9, 21, 10)).toEqual({ column: 9, row: 0, length: 12 });
});

test("a held middle click goes to a program using the mouse, or unanswered, and is dropped over history", () => {
  const idle = { program: false, scrolled: false };

  expect(decideMiddleClick(null, "none")).toBe("forward");
  expect(decideMiddleClick({ ...idle, program: true }, "none")).toBe("forward");
  expect(decideMiddleClick({ ...idle, scrolled: true }, "paste")).toBe("drop");
  expect(decideMiddleClick(idle, "none")).toBe("drop");
  expect(decideMiddleClick(idle, "paste")).toBe("paste");
});

test("the terminal's selection and tmux's compare alike whatever their line ends", () => {
  expect(comparableText("one  \r\ntwo\r\n")).toBe(comparableText("one\ntwo"));
});
