import * as v from "valibot";
import { formEmail } from "~/utils/formEmail";

export const registerFormSchema = v.pipe(
  v.object({
    firstName: v.pipe(v.string(), v.nonEmpty("Required")),
    lastName: v.pipe(v.string(), v.nonEmpty("Required")),
    email: formEmail("Required", "Invalid email"),
    password: v.pipe(v.string(), v.minLength(5, "Required")),
    chooseTeam: v.boolean(),
    teamId: v.string(),
    teamName: v.string(),
  }),
  v.forward(
    v.partialCheck([["chooseTeam"], ["teamId"]], draft => !draft.chooseTeam || draft.teamId.length > 0, "Required"),
    ["teamId"],
  ),
  v.forward(
    v.partialCheck([["chooseTeam"], ["teamName"]], draft => draft.chooseTeam || draft.teamName.length > 0, "Required"),
    ["teamName"],
  ),
);
