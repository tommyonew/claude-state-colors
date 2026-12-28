declare module 'claude-code' {
  interface PluginState {
    'state-colors': { session: 'busy' | 'waiting' | 'idle'; hasShell: boolean }
  }
}
