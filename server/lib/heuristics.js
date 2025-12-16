// server/lib/heuristics.js

export function summarize(email) {
  const lines = email.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const long = lines.sort((a,b)=>b.length-a.length)[0] || email;
  return long.length > 160 ? long.slice(0,157) + "..." : long;
}

export function detectScheduleIntent(t) {
  return /\b(meet|meeting|call|schedule|availability|available|zoom|google meet)\b/i.test(t);
}

export function detectReplyIntent(t) {
  return /\b(can you|could you|please|share|send|review|confirm|approve)\b/i.test(t);
}

export function parseDueDate(t) {
  const m1 = t.match(/\bby\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i);
  if (m1) {
    const target = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"]
      .indexOf(m1[1].toLowerCase());
    const now = new Date();
    const diff = (target - now.getDay() + 7) % 7 || 7;
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff, 17, 0, 0);
    return d.toISOString();
  }
  const m2 = t.match(/\bby\s+([A-Za-z]{3,9})\s+(\d{1,2})\b/); // e.g:- by December 12
  if (m2) {
    const d = new Date(`${m2[1]} ${Number(m2[2])}, ${new Date().getFullYear()} 17:00:00`);
    return isNaN(d.getTime()) ? null : d.toISOString();
  }
  return null;
}

export function proposeSlots() {
  // v1: tomorrow 10:00, 14:00, 16:00 local
  const base = new Date();
  const tomorrow = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 1);
  return [10, 14, 16].map(h => {
    const d = new Date(tomorrow);
    d.setHours(h, 0, 0, 0);
    return d.toISOString();
  });
}

export function buildDraft(email) {
  const name = email.match(/from:\s*(.+)/i)?.[1]?.split("\n")[0]?.split("<")[0]?.trim() || "there";
  const tldr = summarize(email);
  return `Hi ${name},

Thanks for reaching out. Here’s my understanding: ${tldr}

Proposed next step:
• If you'd like to meet, I can share time options.
• If you need a doc or detail, tell me and I’ll send it.

Best,
Rajat`;
}

export function suggestActions(email) {
  const actions = [];
  if (detectScheduleIntent(email)) {
    actions.push({
      type: "schedule",
      reason: "Scheduling language detected.",
      confidence: 0.78,
      payload: { slots: proposeSlots() }
    });
  }
  if (detectReplyIntent(email)) {
    actions.push({
      type: "reply",
      reason: "Request language detected.",
      confidence: 0.72,
      payload: { draft: buildDraft(email) }
    });
  }
  const due = parseDueDate(email);
  const title = (email.match(/subject:\s*(.+)/i)?.[1] || "Follow up on the email").trim();
  actions.push({
    type: "task",
    reason: due ? "Due date detected." : "Likely follow-up.",
    confidence: due ? 0.7 : 0.5,
    payload: { title, due: due || undefined }
  });
  actions.push({
    type: "note",
    reason: "Capture context for later.",
    confidence: 0.6,
    payload: { summary: summarize(email) }
  });
  return actions;
}
