import { renderApp } from '../app'

describe('renderApp', () => {
  it('returns portal navigation and welcome copy', () => {
    const html = renderApp()

    expect(html).toContain('Internal Engineering Portal')
    expect(html).toContain('Platform Enablement Hub')
    expect(html).toContain('Welcome')
    expect(html).toContain('Team Calendar')
    expect(html).toContain('Project 3 (Placeholder)')
  })
})
