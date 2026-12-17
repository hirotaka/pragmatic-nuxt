export function useChatFeatures() {
  // Only the availability flags belong in the hydration payload.
  return useState('chat-features', () => {
    const github = useRuntimeConfig().oauth?.github
    return {
      githubSignIn: !!(github?.clientId && github.clientSecret),
      needsGatewayKey: import.meta.server && needsDevGatewayKey()
    }
  })
}
