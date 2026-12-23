import { describe, expect, it } from "vitest";
import { EMAIL, gmailFor, mailtoFor, MESSAGE_MAX, validateContact } from "@/lib/contact";

const good = { name: "Ada", email: "ada@example.com", message: "Hello, I have a project." };

describe("contact form", () => {
  it("accepts a complete message", () => expect(validateContact(good)).toEqual({}));

  it("names every missing field", () => expect(Object.keys(validateContact({ name: " ", email: "", message: "\n" }))).toEqual(["name", "email", "message"]));

  it.each(["ada", "ada@", "ada@example", "a b@example.com", "@example.com"])("rejects %s", (email) => expect(validateContact({ ...good, email }).email).toBeTruthy());

  it("limits the message length", () => {
    expect(validateContact({ ...good, message: "Too short" }).message).toBeTruthy();
    expect(validateContact({ ...good, message: "x".repeat(MESSAGE_MAX) }).message).toBeUndefined();
    expect(validateContact({ ...good, message: "x".repeat(MESSAGE_MAX + 1) }).message).toBeTruthy();
  });

  it("encodes the draft so typed text can't add mail headers", () => {
    const url = new URL(mailtoFor({ name: "Ada\r\nBcc: x@example.com", email: "ada@example.com", message: "Fish & chips?\nYes & no" }));
    expect(url.pathname).toBe(EMAIL);
    expect([...url.searchParams.keys()]).toEqual(["subject", "body"]);
    expect(url.searchParams.get("subject")).toBe("Message from Ada Bcc: x@example.com");
    expect(url.searchParams.get("body")).toContain("Fish & chips?\r\nYes & no");
  });

  it("builds the same draft for Gmail", () => {
    const url = new URL(gmailFor(good));
    expect(url.origin).toBe("https://mail.google.com");
    expect(url.searchParams.get("to")).toBe(EMAIL);
    expect(url.searchParams.get("body")).toBe("Hello, I have a project.\r\n\r\nAda\r\nada@example.com");
  });
});
