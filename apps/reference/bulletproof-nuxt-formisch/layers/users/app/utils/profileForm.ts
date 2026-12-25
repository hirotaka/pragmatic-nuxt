import * as v from "valibot";
import { formEmail } from "~/utils/formEmail";

export const profileFormSchema = v.object({
  firstName: v.pipe(v.string(), v.nonEmpty("First name is required")),
  lastName: v.pipe(v.string(), v.nonEmpty("Last name is required")),
  email: formEmail("Email is required", "Invalid email address"),
  bio: v.string(),
});
