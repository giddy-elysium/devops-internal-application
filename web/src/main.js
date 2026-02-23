import './styles.css'
import { initApp, renderApp } from './app.js'

document.querySelector('#app').innerHTML = renderApp()
initApp({ apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000' })
