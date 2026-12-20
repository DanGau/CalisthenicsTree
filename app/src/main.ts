import './style.css'
import { start } from './ui/app'

start(document.getElementById('app')!)

if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('./sw.js')
