import { renderApp } from '../app'

describe('renderApp', () => {
  it('returns portal navigation and welcome copy', () => {
    const html = renderApp()

    expect(html).toContain('Internal Engineering Portal')
    expect(html).toContain('DevOps Command Center')
    expect(html).toContain('Welcome')
    expect(html).toContain('Team Calendar')
    expect(html).toContain('Desk Booking')
    expect(html).toContain('Asset Register')
    expect(html).toContain('DORA Metrics')
    expect(html).toContain('Teams')
    expect(html).toContain('Project 3 (Placeholder)')
  })
})
