import './style.css'
import { start } from './ui/app'

start(document.getElementById('app')!)

// Offline: the service worker caches the app on the first visit. Dev serves modules unbundled, so it only runs in builds.
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('./sw.js')
