export const EMAIL = "mosesadera777@gmail.com";

export interface ContactFields {
  name: string;
  email: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Longer bodies are cut off or refused by some mail apps when passed through a link. */
export const MESSAGE_MAX = 1500;

export function validateContact(f: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  if (!f.name.trim()) errors.name = "Enter your name.";
  if (!f.email.trim()) errors.email = "Enter your email address so I can reply.";
  else if (!EMAIL_PATTERN.test(f.email.trim())) errors.email = "Enter a full address, like name@example.com.";
  const message = f.message.trim();
  if (!message) errors.message = "Write a message.";
  else if (message.length < 10) errors.message = "Add a little more detail, at least 10 characters.";
  else if (message.length > MESSAGE_MAX) errors.message = `Shorten the message to ${MESSAGE_MAX} characters or fewer.`;
  return errors;
}

function draft(f: ContactFields) {
  const name = f.name.trim().replace(/[\r\n]+/g, " ");
  const body = `${f.message.trim()}\n\n${name}\n${f.email.trim()}`.replace(/\r?\n/g, "\r\n");
  return { subject: encodeURIComponent(`Message from ${name}`), body: encodeURIComponent(body) };
}

export function mailtoFor(f: ContactFields): string {
  const { subject, body } = draft(f);
  return `mailto:${EMAIL}?subject=${subject}&body=${body}`;
}

/** The same draft in Gmail, for people whose browser has no mail app set up. */
export function gmailFor(f: ContactFields): string {
  const { subject, body } = draft(f);
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${subject}&body=${body}`;
}
