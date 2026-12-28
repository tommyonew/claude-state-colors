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

test('green while a turn runs, red when it has ended', async ($, on) => {
  on('session.state', (_, e) => ({ status: e.status }))
  // A background agent keeps the session busy. That alone must not make the bar green.
  await $.session.state({ status: 'busy' })

  for (const [isWorking, label] of [[true, 'Working'], [false, 'Stopped']] as const) {
    const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking } })
    expect((await ui.find({ type: 'Text' }))?.text).toContain(label)
    await ui.unmount()
  }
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
