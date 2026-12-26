/**
 * Host half of in-place edit-and-resend.
 *
 * A Session log is append-only, so editing happens on the model-visible
 * surface: one replacement user/message shadows the stopped Turn's surface
 * nodes, then an empty continuation message wakes the same Agent for a new
 * Turn. The original append events remain in the log for audit; the browser
 * renders the replacement at the original message and hides the shadowed rows.
 */
import { randomUUID } from "node:crypto";

/** Error carrying a stable code. */
function codedError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

/**
 * Read a text-only prompt. Attachments and other content blocks are rejected
 * because the inline editor restores text only.
 * @param content - user/message content blocks.
 * @returns the exact text, or null for unsupported or blank content.
 */
export function textOnlyPrompt(content) {
  if (!Array.isArray(content) || content.length === 0) return null;
  let text = "";
  for (const block of content) {
    if (block === null || typeof block !== "object" || block.type !== "text" || typeof block.text !== "string") return null;
    text += block.text;
  }
  return text.trim() === "" ? null : text;
}

/**
 * Locate the primary human prompt of the latest user-stopped Turn.
 * @param events - contiguous durable Session events.
 * @param messageId - durable id of the candidate user message.
 * @returns message id/seq/turn and text, or null when ineligible.
 */
export function locateStoppedPrompt(events, messageId) {
  if (!Array.isArray(events) || typeof messageId !== "string" || messageId === "") return null;
  const messageIndex = events.findIndex(event => event.type === "user/message" && event.data?.id === messageId);
  if (messageIndex < 0) return null;
  const message = events[messageIndex];
  if (message.data?.source?.kind !== "user") return null;
  const text = textOnlyPrompt(message.data.content);
  if (text === null) return null;

  let startIndex = -1;
  for (let index = messageIndex; index >= 0; index -= 1) {
    if (events[index].type === "turn/start") {
      startIndex = index;
      break;
    }
  }
  if (startIndex < 0) return null;
  let endIndex = -1;
  for (let index = startIndex + 1; index < events.length; index += 1) {
    if (events[index].type === "turn/end") {
      endIndex = index;
      break;
    }
  }
  if (endIndex < 0) return null;
  const reason = events[endIndex].data?.reason;
  if (reason?.kind !== "aborted" || reason.reason?.kind !== "user") return null;
  for (let index = endIndex + 1; index < events.length; index += 1) {
    if (events[index].type === "turn/start") return null;
  }
  for (let index = startIndex + 1; index < messageIndex; index += 1) {
    const event = events[index];
    if (event.type === "user/message" && event.data?.source?.kind === "user") return null;
  }
  const turn = events[startIndex].data?.turn;
  if (!Number.isSafeInteger(turn) || turn < 1) return null;
  return { messageId, promptSeq: message.seq, turn, text };
}

/**
 * Surface nodes to replace for the stopped Turn. The prompt must still be on
 * the model-visible surface; every surface node after it belongs to the
 * stopped Turn or is a trailing standalone message.
 * @param surfaceNodes - current Session surface sequences in model order.
 * @param promptSeq - sequence of the stopped Turn's user prompt.
 * @returns non-empty shadowed sequences, or null.
 */
export function shadowedSurface(surfaceNodes, promptSeq) {
  const start = surfaceNodes.indexOf(promptSeq);
  if (start < 0) return null;
  const shadowed = surfaceNodes.slice(start);
  return shadowed.length === 0 ? null : shadowed;
}

/** Latest Turn that ended because the user stopped it. */
function latestStoppedTurn(events) {
  let startIndex = -1;
  for (let index = events.length - 1; index >= 0; index -= 1) {
    if (events[index].type === "turn/start") {
      startIndex = index;
      break;
    }
  }
  if (startIndex < 0) return null;
  let endIndex = -1;
  for (let index = startIndex + 1; index < events.length; index += 1) {
    if (events[index].type === "turn/end") {
      endIndex = index;
      break;
    }
  }
  if (endIndex < 0) return null;
  const reason = events[endIndex].data?.reason;
  if (reason?.kind !== "aborted" || reason.reason?.kind !== "user") return null;
  const turn = events[startIndex].data?.turn;
  return Number.isSafeInteger(turn) && turn >= 1 ? { turn, startIndex, endIndex } : null;
}

/**
 * Resolve an edit of an already-edited message: the latest user-stopped Turn
 * must have been started by an empty continuation whose replacement node is
 * `replaceSeq`, and that replacement must still be an edit-resend prompt.
 * @param events - contiguous durable Session events.
 * @param replaceSeq - seq of the previous edit-resend replacement message.
 * @returns target seq and current Turn, or null.
 */
export function locateRepeatEdit(events, replaceSeq) {
  if (!Array.isArray(events) || !Number.isSafeInteger(replaceSeq) || replaceSeq < 0) return null;
  const stopped = latestStoppedTurn(events);
  if (stopped === null) return null;
  const target = events[replaceSeq];
  if (target === undefined || target.type !== "user/message" || target.data?.source?.kind !== "user" || target.data?.source?.editResend !== true) return null;
  let matched = false;
  for (let index = stopped.startIndex + 1; index <= stopped.endIndex; index += 1) {
    const event = events[index];
    if (event.type === "user/message" && event.data?.source?.kind === "edit-resend" && event.data.source.replacementSeq === replaceSeq) {
      matched = true;
      break;
    }
  }
  return matched ? { targetSeq: replaceSeq, turn: stopped.turn } : null;
}

/** Validate replacement text supplied by the inline editor. */
function replacementText(text) {
  if (typeof text !== "string" || text.trim() === "") return null;
  return text;
}

/**
 * Replace the stopped Turn on the model-visible surface and wake the same
 * Agent for a fresh assistant Turn. The original log events stay; the
 * replacement is the only edited prompt the model sees.
 * @param ctx - Host context with live Agents and Sessions.
 * @param request - source Session, stopped message identity, and edited text.
 * @returns original/new Turn identity and the continuation receipt.
 */
export async function applyInPlaceEdit(ctx, request) {
  const { sessionId, messageId } = request;
  const text = replacementText(request.text);
  if (text === null) throw codedError("edit-inplace/invalid-text", "the edited message must contain text");
  const agent = ctx.agents.get(sessionId);
  if (agent === undefined) throw codedError("edit-inplace/agent-unavailable", "the Session has no live Agent");
  const session = agent.session;
  const events = await session.readEvents();
  let targetSeq;
  let turn;
  if (Number.isSafeInteger(request.replaceSeq) && request.replaceSeq > 0) {
    const repeat = locateRepeatEdit(events, request.replaceSeq);
    if (repeat === null) throw codedError("edit-inplace/unavailable", "the edited message is not the latest user-stopped prompt");
    targetSeq = repeat.targetSeq;
    turn = repeat.turn;
  } else {
    const stopped = locateStoppedPrompt(events, messageId);
    if (stopped === null) throw codedError("edit-inplace/unavailable", "the message is not the latest user-stopped prompt");
    targetSeq = stopped.promptSeq;
    turn = stopped.turn;
  }
  // Re-read right before appending: the turn must still be the latest and its
  // prompt must still be on the model-visible surface.
  const shadowed = shadowedSurface([...session.surface.nodes], targetSeq);
  if (shadowed === null) throw codedError("edit-inplace/surface-changed", "the stopped message is no longer on the surface");

  const replacement = session.append("user/message", {
    id: randomUUID(),
    role: "user",
    content: [{ type: "text", text }],
    source: { kind: "user", rpcId: randomUUID(), editResend: true },
  }, {
    surfaceOp: {
      op: "replace",
      startSeq: targetSeq,
      endSeq: shadowed[shadowed.length - 1],
    },
    sourceEventSeqs: shadowed,
  });

  agent.followup({
    id: randomUUID(),
    role: "user",
    content: [],
    source: { kind: "edit-resend", replacementSeq: replacement.seq },
  });

  return {
    turn,
    newTurn: turn + 1,
    replacementSeq: replacement.seq,
    surfaceCount: shadowed.length,
  };
}
