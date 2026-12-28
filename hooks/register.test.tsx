import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

const BAND = {
  plugin: 'state-colors',
  component: 'AbovePrompt',
  requestId: 'state-colors',
  surface: 'terminal',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

test('green while a turn runs, with or without an agent', async ($, on) => {
  on('session.state', (_, e) => ({ status: e.status }))
  await $.session.state({ status: 'busy' })

  const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking: true } })
  expect((await ui.find({ type: 'Text' }))?.text).toContain('Working')
  await ui.unmount()
})

test('green while only an agent runs, and red once it has finished', async ($, on) => {
  on('session.state', (_, e) => ({ status: e.status }))
  // No turn runs, so what keeps the session busy is a background agent.
  await $.session.state({ status: 'busy' })

  const ui = await $.ui.mount(BAND)
  expect((await ui.find({ type: 'Text' }))?.text).toContain('Waiting for an agent')
  expect((await ui.find({ type: 'Box' }))?.props.backgroundColor).toBe('#BFE8C5')

  await $.session.state({ status: 'idle' })
  expect((await ui.find({ type: 'Text' }))?.text).toContain('Stopped')
  await ui.unmount()
})

test('yellow while the session waits for the person', async ($, on) => {
  on('session.state', (_, e) => ({ status: e.status }))

  const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking: true } })
  await $.session.state({ status: 'waiting', waitingFor: 'input needed' })
  expect((await ui.find({ type: 'Text' }))?.text).toContain('Waiting for you')

  await $.session.state({ status: 'busy' })
  expect((await ui.find({ type: 'Text' }))?.text).toContain('Working')
  await ui.unmount()
})

const HINT = {
  plugin: 'state-colors',
  component: 'PromptHint',
  requestId: 'prompt-hint',
  surface: 'terminal',
  props: { isDraft: false, isWorking: false, hint: '(shift+tab to cycle)' },
} as const

/** The engine's own line under the prompt, as it is drawn beneath the plugin. */
const footer = (on: On) => on('ui.render', { component: 'PromptHint' }, ($, e) => {
  const { Text } = $.ui.resolve(e)

  return <Text>{e.props.hint}</Text>
})

test('blue while only a shell runs, and red once it has ended', async ($, on) => {
  const clock = mock.clock(on)
  footer(on)
  on('session.state', (_, e) => ({ status: e.status }))
  const bar = await $.ui.mount(BAND)
  const says = async () => (await bar.find({ type: 'Text' }))?.text
  const draw = async (props: { hint: string; isShellMode?: true }) => {
    const line = await $.ui.mount({ ...HINT, props: { ...HINT.props, ...props } })
    await clock.advance(10)
    // The line itself stays as the engine draws it.
    expect((await line.find({ type: 'Text' }))?.text).toBe(props.hint)
    await line.unmount()
  }

  for (const hint of ['1 shell · ↓ to manage', '12 shells']) {
    await draw({ hint })
    expect(await says()).toContain('Shell running')
    expect((await bar.find({ type: 'Box' }))?.props.backgroundColor).toBe('#BFD9F5')

    // Typing a command of one's own hides the count, and the shell still runs.
    await draw({ hint: '! for shell mode', isShellMode: true })
    expect(await says()).toContain('Shell running')

    await draw({ hint: '(shift+tab to cycle) · ← for agents' })
    expect(await says()).toContain('Stopped')
  }
  await bar.unmount()
})

test('a turn, an agent and a question come before a shell', async ($, on) => {
  const clock = mock.clock(on)
  footer(on)
  on('session.state', (_, e) => ({ status: e.status }))
  const line = await $.ui.mount({ ...HINT, props: { ...HINT.props, hint: '1 shell' } })
  await clock.advance(10)

  for (const [status, isWorking, label] of [
    ['busy', true, 'Working'], ['busy', false, 'Waiting for an agent'], ['waiting', false, 'Waiting for you'],
    ['idle', false, 'Shell running'],
  ] as const) {
    await $.session.state(status === 'waiting' ? { status, waitingFor: 'input needed' } : { status })
    const bar = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking } })
    expect((await bar.find({ type: 'Text' }))?.text).toContain(label)
    await bar.unmount()
  }
  await line.unmount()
})
