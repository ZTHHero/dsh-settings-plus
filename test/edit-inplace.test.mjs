import assert from "node:assert/strict";
import test from "node:test";

import { locateRepeatEdit, locateStoppedPrompt, shadowedSurface, textOnlyPrompt } from "../lib/edit-inplace.js";

const start = (seq, turn = 1) => ({ seq, type: "turn/start", data: { turn } });
const end = (seq, turn = 1, reason = { kind: "aborted", reason: { kind: "user" } }) => ({
  seq,
  type: "turn/end",
  data: { turn, reason },
});
const message = (seq, id, text = "hello", kind = "user") => ({
  seq,
  type: "user/message",
  data: { id, source: { kind }, content: [{ type: "text", text }] },
});

test("textOnlyPrompt joins text blocks and rejects attachments or blank prompts", () => {
  assert.equal(textOnlyPrompt([{ type: "text", text: "a" }, { type: "text", text: "b" }]), "ab");
  assert.equal(textOnlyPrompt([{ type: "text", text: "  \n" }]), null);
  assert.equal(textOnlyPrompt([{ type: "text", text: "look" }, { type: "image", attachment: {} }]), null);
  assert.equal(textOnlyPrompt([]), null);
});

test("locateStoppedPrompt finds the primary prompt of the latest user-stopped Turn", () => {
  const events = [
    start(0, 1),
    message(1, "m1", "first prompt"),
    end(2, 1, { kind: "completed" }),
    start(3, 2),
    message(4, "m2", "stopped prompt"),
    end(5, 2),
  ];
  assert.deepEqual(locateStoppedPrompt(events, "m2"), {
    messageId: "m2",
    promptSeq: 4,
    turn: 2,
    text: "stopped prompt",
  });
});

test("a completed, superseded, or non-user-stop Turn is not editable", () => {
  const completed = [
    start(0),
    message(1, "m1", "prompt"),
    { seq: 2, type: "turn/end", data: { turn: 1, reason: { kind: "completed" } } },
  ];
  assert.equal(locateStoppedPrompt(completed, "m1"), null);

  const superseded = [
    ...completed.slice(0, 2),
    end(2),
    start(3, 2),
    message(4, "m2", "next"),
  ];
  assert.equal(locateStoppedPrompt(superseded, "m1"), null);

  const hooked = [start(0), message(1, "m1", "prompt"), end(2, 1, { kind: "aborted", reason: { kind: "hook", reason: "x" } })];
  assert.equal(locateStoppedPrompt(hooked, "m1"), null);
});

test("only the opening human message and text-only content qualify", () => {
  const steering = [start(0), message(1, "m1", "primary"), message(2, "m2", "second human"), end(3)];
  assert.equal(locateStoppedPrompt(steering, "m2"), null);
  assert.equal(locateStoppedPrompt(steering, "m1")?.turn, 1);

  const injected = [start(0), message(1, "m1", "prompt"), message(2, "context", "runtime", "runtime-context"), end(3)];
  assert.equal(locateStoppedPrompt(injected, "context"), null);
  assert.equal(locateStoppedPrompt(injected, "m1")?.text, "prompt");

  const attached = [
    start(0),
    {
      seq: 1,
      type: "user/message",
      data: { id: "m1", source: { kind: "user" }, content: [{ type: "text", text: "look" }, { type: "image", attachment: {} }] },
    },
    end(2),
  ];
  assert.equal(locateStoppedPrompt(attached, "m1"), null);
});

test("shadowedSurface replaces the prompt and every later surface node in the stopped Turn", () => {
  assert.deepEqual(shadowedSurface([1, 2, 5, 8, 12], 5), [5, 8, 12]);
  assert.equal(shadowedSurface([1, 2, 5], 99), null);
  assert.equal(shadowedSurface([], 1), null);
});

test("an edited message can be edited again after its continuation Turn is stopped", () => {
  const replacement = {
    seq: 3,
    type: "user/message",
    data: { id: "edited-1", source: { kind: "user", editResend: true }, content: [{ type: "text", text: "first edit" }] },
  };
  const events = [
    start(0, 1),
    message(1, "original", "original"),
    end(2, 1),
    replacement,
    start(4, 2),
    {
      seq: 5,
      type: "user/message",
      data: { id: "trigger", role: "user", content: [], source: { kind: "edit-resend", replacementSeq: 3 } },
    },
    message(6, "context", "runtime", "runtime-context"),
    end(7, 2),
  ];
  assert.deepEqual(locateRepeatEdit(events, 3), { targetSeq: 3, turn: 2 });
  assert.equal(locateRepeatEdit(events, 1), null, "only an edit-resend replacement qualifies");

  const completed = events.map(event => event.type === "turn/end" && event.seq === 7
    ? end(7, 2, { kind: "completed" })
    : event);
  assert.equal(locateRepeatEdit(completed, 3), null, "the latest continuation Turn must be user-stopped");
});
