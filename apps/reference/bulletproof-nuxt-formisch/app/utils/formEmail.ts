import * as v from "valibot";

// Match the server's Zod email policy; Valibot's default rejects apostrophes.
const apiEmail = /^(?:[A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;

export const formEmail = (required: string, invalid: string) =>
  v.pipe(v.string(), v.nonEmpty(required), v.regex(apiEmail, invalid));
