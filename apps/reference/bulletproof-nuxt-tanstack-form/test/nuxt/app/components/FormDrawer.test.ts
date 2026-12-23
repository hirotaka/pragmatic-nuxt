import { afterEach, expect, test } from "vitest";
import { cleanup, waitFor, within } from "@testing-library/vue";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import userEvent from "@testing-library/user-event";
import { h } from "vue";
import FormDrawer from "~~/app/components/FormDrawer.vue";
import DiscussionUpdateForm from "#layers/discussions/app/components/DiscussionUpdateForm.vue";

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

test("FormDrawer opens and closes with the Sheet slot while rendering presentation slots", async () => {
  const wrapper = await mountSuspended(FormDrawer, {
    props: { title: "Create Item" },
    slots: {
      triggerButton: "<button>Open drawer</button>",
      default: ({ close }: { close: () => void }) => h("div", [
        h("span", "Drawer body"),
        h("button", { type: "button", onClick: close }, "Finish"),
      ]),
      submitButton: "<button type='submit'>Submit drawer</button>",
    },
  });
  const bodyScreen = within(document.body);
  const trigger = within(wrapper.element as HTMLElement).getByRole("button", { name: "Open drawer" });

  await userEvent.click(trigger);
  const drawer = await bodyScreen.findByRole("dialog", { name: "Create Item" });
  expect(within(drawer).getByText("Drawer body")).toBeDefined();
  expect(within(drawer).getByRole("button", { name: "Submit drawer" })).toBeDefined();
  expect(drawer.classList.contains("justify-between")).toBe(false);
  const body = drawer.querySelector("[data-slot='form-drawer-body']");
  expect(body).not.toBeNull();
  expect(Array.from(body?.classList ?? [])).toEqual(
    expect.arrayContaining(["grid", "flex-1", "auto-rows-min", "px-4"]),
  );

  await userEvent.click(within(drawer).getByRole("button", { name: "Finish" }));
  await waitFor(() => expect(bodyScreen.queryByRole("dialog", { name: "Create Item" })).toBeNull());

  await userEvent.click(trigger);
  const reopened = await bodyScreen.findByRole("dialog", { name: "Create Item" });
  const footer = reopened.querySelector("[data-slot='sheet-footer']");
  expect(footer).not.toBeNull();
  await userEvent.click(within(footer as HTMLElement).getByRole("button", { name: "Close" }));
  await waitFor(() => expect(bodyScreen.queryByRole("dialog", { name: "Create Item" })).toBeNull());
});

test("editing another discussion resets the draft and validation even when saved text is identical", async () => {
  const wrapper = await mountSuspended(DiscussionUpdateForm, {
    attachTo: document.body,
    props: { discussionId: "first", title: "Saved title", body: "Saved body" },
  });
  try {
    const form = within(wrapper.element as HTMLElement);
    const title = form.getByLabelText<HTMLInputElement>("Title");
    const body = form.getByLabelText<HTMLTextAreaElement>("Body");
    await userEvent.clear(title);
    await userEvent.clear(body);
    await userEvent.type(body, "Unsaved draft");
    expect(title.getAttribute("aria-invalid")).toBe("true");

    await wrapper.setProps({ discussionId: "second" });
    expect(title.value).toBe("Saved title");
    expect(body.value).toBe("Saved body");
    expect(title.hasAttribute("aria-invalid")).toBe(false);
  }
  finally {
    wrapper.unmount();
  }
});
