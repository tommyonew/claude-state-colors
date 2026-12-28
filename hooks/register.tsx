import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const session = atom({ plugin: 'state-colors', key: 'session' } as const, 'idle')

// Dark words on a pastel ground, so the bar reads the same in a light and a dark terminal.
const LOOKS = {
  working: { label: 'Working', ground: '#BFE8C5', words: '#1E4427' },
  // The same green: the work goes on, only not in Claude's own turn.
  agent: { label: 'Waiting for an agent', ground: '#BFE8C5', words: '#1E4427' },
  waiting: { label: 'Waiting for you', ground: '#FBEAA0', words: '#4F4005' },
  stopped: { label: 'Stopped', ground: '#F6C1C1', words: '#5A1C1C' },
}

export const register: Register = on => {
  on('session.state', async ($, e, next) => {
    await update($, session, () => e.status)

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'terminal' || e.props.hasSurvey) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const status = await read($, session)
    // The session is also `busy` while a background agent runs. Without a turn, that is all it can be:
    // Claude has stopped, the person can type, and Claude goes on when the agent has finished.
    const state = status === 'waiting' ? 'waiting' : e.props.isWorking ? 'working' : status === 'busy' ? 'agent' : 'stopped'
    const { label, ground, words } = LOOKS[state]

    return (
      <Box width={e.props.bodyColumns} backgroundColor={ground}>
        <Text color={words} bold> {label}</Text>
      </Box>
    )
  })

  // A question or a permission prompt can cover the bar, so they get one of their own.
  on('ui.render', { component: 'AskUserQuestion' }, async ($, e, next) => {
    if (e.surface !== 'terminal') {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const { label, ground, words } = LOOKS.waiting

    return (
      <Box flexDirection="column">
        <Box backgroundColor={ground}><Text color={words} bold> {label}</Text></Box>
        {await next(e)}
      </Box>
    )
  })

  on('ui.render', { component: 'Ask' }, async ($, e, next) => {
    const { Box, Text } = $.ui.resolve(e)
    const { label, ground, words } = LOOKS.waiting

    return (
      <Box flexDirection="column">
        <Box backgroundColor={ground}><Text color={words} bold> {label}</Text></Box>
        {await next(e)}
      </Box>
    )
  })
}
