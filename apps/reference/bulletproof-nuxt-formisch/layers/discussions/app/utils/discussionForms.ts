import * as v from "valibot";

// Both discussion editors send title and body, even though PATCH accepts a subset.
export const discussionFormSchema = v.object({
  title: v.pipe(v.string(), v.nonEmpty("Required")),
  body: v.pipe(v.string(), v.nonEmpty("Required")),
});

export const commentFormSchema = v.object({
  body: v.pipe(v.string(), v.nonEmpty("Comment body is required")),
});
