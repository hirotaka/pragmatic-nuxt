export async function useDiscussion(id: MaybeRefOrGetter<string>, options: { server?: boolean } = {}) {
  return await useAPI(() => `/api/discussions/${toValue(id)}`, options);
}
