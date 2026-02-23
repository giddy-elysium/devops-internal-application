import { renderApp } from '../app'

describe('renderApp', () => {
  it('returns scaffold content', () => {
    const html = renderApp()

    expect(html).toContain('DevOps Internal Application')
    expect(html).toContain('Vite + Tailwind CSS + Babel + Jest')
  })
})
