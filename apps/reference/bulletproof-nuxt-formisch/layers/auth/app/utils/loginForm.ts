import * as v from "valibot";
import { formEmail } from "~/utils/formEmail";

export const loginFormSchema = v.object({
  email: formEmail("Required", "Invalid email"),
  password: v.pipe(v.string(), v.minLength(5, "Required")),
});
