import { renderToStaticMarkup } from 'react-dom/server'
import App from './App'

// Used only while building: the page as HTML, so search engines can read it without running JavaScript
export const render = () => renderToStaticMarkup(<App />)
