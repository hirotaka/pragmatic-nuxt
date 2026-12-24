import { computed, shallowRef } from "vue";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  mockNuxtImport,
  mountSuspended,
  registerEndpoint,
} from "@nuxt/test-utils/runtime";
import { readBody } from "h3";
import { cleanup, fireEvent, waitFor, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import ProfilePage from "#layers/users/app/pages/app/profile.vue";

const { notify, refreshSession } = vi.hoisted(() => ({
  notify: vi.fn(),
  refreshSession: vi.fn(),
}));
const session = shallowRef<Record<string, unknown> | null>(null);

const profile = {
  id: "user-1",
  email: "user@example.com",
  firstName: "Test",
  lastName: "User",
  role: "USER",
  bio: "Existing bio",
  teamId: "team-1",
  createdAt: "2026-07-10T00:00:00.000Z",
};

mockNuxtImport("useUserSession", () => () => ({
  session,
  user: computed(() => session.value?.user ?? null),
  loggedIn: computed(() => Boolean(session.value?.user)),
  fetch: refreshSession,
}));
vi.mock("vue-sonner", () => ({ toast: { success: notify, error: notify } }));

beforeEach(() => {
  notify.mockClear();
  refreshSession.mockReset().mockResolvedValue(undefined);
  session.value = { id: "session-1", user: profile };
});
const owners: { unmount: () => void }[] = [];
afterEach(() => {
  owners.splice(0).forEach(owner => owner.unmount());
  cleanup();
  document.body.innerHTML = "";
});

async function openProfile() {
  const wrapper = await mountSuspended(ProfilePage, { attachTo: document.body });
  owners.push(wrapper);
  const page = within(wrapper.element as HTMLElement);
  const trigger = page.getByRole("button", { name: "Update Profile" });
  await userEvent.click(trigger);
  const drawer = await within(document.body).findByRole("dialog", {
    name: "Update Profile",
  });
  return { page, trigger, drawer: within(drawer) };
}

test("shows the signed-in profile and populates the real update drawer", async () => {
  const { page, trigger, drawer } = await openProfile();
  expect(
    page.getByText("Manage the account details used across this workspace."),
  ).toBeTruthy();
  expect(page.getByText("User Information")).toBeTruthy();
  expect(page.getByText("Existing bio")).toBeTruthy();
  expect((drawer.getByLabelText("First Name") as HTMLInputElement).value).toBe(
    "Test",
  );
  expect((drawer.getByLabelText("Bio") as HTMLTextAreaElement).value).toBe(
    "Existing bio",
  );
  expect(trigger.querySelector("svg")).toBeTruthy();
});

test("keeps an open profile draft when session data changes and loads the new data on reopen", async () => {
  const { trigger, drawer } = await openProfile();
  const bio = drawer.getByLabelText<HTMLTextAreaElement>("Bio");
  await userEvent.clear(bio);
  await userEvent.type(bio, "Unsaved bio");

  session.value = { user: { ...profile, bio: "Refreshed bio" } };
  await within(document.body).findByText("Refreshed bio");
  expect(bio.value).toBe("Unsaved bio");

  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(within(document.body).queryByRole("dialog", { name: "Update Profile" })).toBeNull());
  await userEvent.click(trigger);
  const reopened = await within(document.body).findByRole("dialog", { name: "Update Profile" });
  expect(within(reopened).getByLabelText<HTMLTextAreaElement>("Bio").value).toBe("Refreshed bio");

  session.value = { user: { ...profile, id: "user-2", bio: "Another user's bio" } };
  await waitFor(() => expect(within(document.body).queryByRole("dialog", { name: "Update Profile" })).toBeNull());
  await userEvent.click(within(document.body).getByRole("button", { name: "Update Profile" }));
  const newOwner = await within(document.body).findByRole("dialog", { name: "Update Profile" });
  expect(within(newOwner).getByLabelText<HTMLTextAreaElement>("Bio").value).toBe("Another user's bio");
});

test("validates the update before API, then sends the edited profile and closes the drawer", async () => {
  let body: Record<string, unknown> | undefined;
  const handler = vi.fn(async (event) => {
    body = await readBody(event);
    return new Response(null, { status: 204 });
  });
  registerEndpoint("/api/profile", { method: "PATCH", handler });
  const { drawer } = await openProfile();
  await userEvent.clear(drawer.getByLabelText("Email"));
  await userEvent.type(drawer.getByLabelText("Email"), "not-an-email");
  await userEvent.click(drawer.getByRole("button", { name: "Submit" }));
  await drawer.findByText(/invalid email address/i);
  expect(handler).not.toHaveBeenCalled();
  await userEvent.clear(drawer.getByLabelText("Email"));
  await userEvent.type(drawer.getByLabelText("Email"), profile.email);
  await userEvent.clear(drawer.getByLabelText("Bio"));
  await userEvent.type(drawer.getByLabelText("Bio"), "Updated bio");
  await userEvent.click(drawer.getByRole("button", { name: "Submit" }));
  await waitFor(() =>
    expect(body).toMatchObject({
      email: profile.email,
      bio: "Updated bio",
      firstName: "Test",
      lastName: "User",
    }),
  );
  await waitFor(() => expect(notify).toHaveBeenCalledWith("Profile Updated"));
  await waitFor(() =>
    expect(
      within(document.body).queryByRole("dialog", { name: "Update Profile" }),
    ).toBeNull(),
  );
});

test("keeps the edited profile open when session refresh throws and the user remains signed in", async () => {
  session.value = { user: { ...profile, bio: null } };
  refreshSession.mockRejectedValueOnce(new Error("Session request failed"));
  registerEndpoint("/api/profile", {
    method: "PATCH",
    handler: () => new Response(null, { status: 204 }),
  });
  const { drawer } = await openProfile();
  const bio = drawer.getByLabelText("Bio") as HTMLTextAreaElement;
  expect(bio.value).toBe("");
  await userEvent.type(bio, "New bio");
  await userEvent.click(drawer.getByRole("button", { name: "Submit" }));
  await waitFor(() => expect(notify).toHaveBeenCalledWith("Session Unavailable", expect.anything()));
  expect(notify).not.toHaveBeenCalledWith("Profile Updated");
  expect(within(document.body).getByRole("dialog", { name: "Update Profile" }).contains(bio)).toBe(true);
  expect(bio.value).toBe("New bio");
});

test("removes the signed-in profile without reporting success when session refresh clears the user", async () => {
  refreshSession.mockImplementationOnce(async () => {
    session.value = null;
  });
  registerEndpoint("/api/profile", {
    method: "PATCH",
    handler: () => new Response(null, { status: 204 }),
  });
  const { drawer } = await openProfile();
  expect(within(document.body).getByText("User Information")).toBeTruthy();
  await userEvent.click(drawer.getByRole("button", { name: "Submit" }));
  await waitFor(() => expect(refreshSession).toHaveBeenCalledOnce());
  await waitFor(() => expect(within(document.body).queryByRole("dialog", { name: "Update Profile" })).toBeNull());
  expect(within(document.body).queryByText("User Information")).toBeNull();
  expect(notify).not.toHaveBeenCalledWith("Profile Updated");
  expect(notify).toHaveBeenCalledWith("Session Unavailable", {
    description:
      "The request completed, but the session could not be refreshed. Please try again.",
  });
});

test("guards a pending update and keeps the same draft retryable after an API failure", async () => {
  const pending = Promise.withResolvers<Response>();
  const payloads: unknown[] = [];
  registerEndpoint("/api/profile", {
    method: "PATCH",
    handler: async (event) => {
      payloads.push(await readBody(event));
      if (payloads.length === 1) return pending.promise;
      return new Response(null, { status: 204 });
    },
  });
  const { drawer } = await openProfile();
  const bio = drawer.getByLabelText<HTMLTextAreaElement>("Bio");
  const submit = drawer.getByRole("button", { name: "Submit" });
  await userEvent.clear(bio);

  try {
    await userEvent.click(submit);
    await waitFor(() => expect(payloads).toHaveLength(1));
    expect(bio.disabled).toBe(true);
    await fireEvent.submit(bio.closest("form")!);
    expect(bio.disabled).toBe(true);
  }
  finally {
    pending.resolve(Response.json({ message: "Profile update failed" }, { status: 500 }));
  }
  await waitFor(() => expect(bio.disabled).toBe(false));
  expect(bio.value).toBe("");
  expect(notify).not.toHaveBeenCalledWith("Profile Updated");
  await userEvent.click(submit);
  const input = { email: profile.email, firstName: profile.firstName, lastName: profile.lastName, bio: "" };
  await waitFor(() => expect(payloads).toEqual([input, input]));
  await waitFor(() =>
    expect(
      within(document.body).queryByRole("dialog", { name: "Update Profile" }),
    ).toBeNull(),
  );
});
