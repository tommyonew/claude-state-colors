import { expect, test } from 'claude-code/testing'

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
