import { describe, expect, it } from "vitest";

import { ContactSchema, fieldErrorsFrom } from "@/lib/contact-schema";

const valid = {
  name: "Placeholder Person",
  email: "placeholder.person@example.com",
  message: "A message long enough to pass the minimum length rule.",
  website: "",
};

describe("ContactSchema", () => {
  it("accepts a well-formed submission", () => {
    const result = ContactSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("trims surrounding whitespace before validating", () => {
    const result = ContactSchema.safeParse({
      ...valid,
      name: "   Placeholder Person   ",
    });
    expect(result.success && result.data.name).toBe("Placeholder Person");
  });

  it("rejects a name of one character", () => {
    const result = ContactSchema.safeParse({ ...valid, name: "A" });
    expect(result.success).toBe(false);
  });

  it("rejects whitespace posing as a name", () => {
    const result = ContactSchema.safeParse({ ...valid, name: "     " });
    expect(result.success).toBe(false);
  });

  it.each(["not-an-email", "missing@tld", "@example.com", "spaces @ example.com"])(
    "rejects the malformed address %s",
    (email) => {
      expect(ContactSchema.safeParse({ ...valid, email }).success).toBe(false);
    },
  );

  it("rejects a message shorter than ten characters", () => {
    const result = ContactSchema.safeParse({ ...valid, message: "too short" });
    expect(result.success).toBe(false);
  });

  it("rejects a message beyond the 2000 character cap", () => {
    const result = ContactSchema.safeParse({
      ...valid,
      message: "x".repeat(2001),
    });
    expect(result.success).toBe(false);
  });

  it("rejects an over-long email rather than truncating it", () => {
    const result = ContactSchema.safeParse({
      ...valid,
      email: `${"a".repeat(160)}@example.com`,
    });
    expect(result.success).toBe(false);
  });

  it("accepts an empty honeypot and rejects a filled one", () => {
    expect(ContactSchema.safeParse({ ...valid, website: "" }).success).toBe(
      true,
    );
    expect(
      ContactSchema.safeParse({ ...valid, website: "http://spam.example" })
        .success,
    ).toBe(false);
  });
});

describe("fieldErrorsFrom", () => {
  it("reports one message per invalid field and none for valid ones", () => {
    const result = ContactSchema.safeParse({
      ...valid,
      name: "A",
      email: "nope",
    });
    expect(result.success).toBe(false);
    if (result.success) return;

    const errors = fieldErrorsFrom(result.error);
    expect(Object.keys(errors).sort()).toEqual(["email", "name"]);
    expect(errors.message).toBeUndefined();
  });
});
