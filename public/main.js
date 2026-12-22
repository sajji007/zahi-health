import {boot} from './app.js';import './pages.js';import './staff.js';
boot();if('serviceWorker' in navigator&&!window.ZahiApp)navigator.serviceWorker.register('/sw.js').catch(()=>{});
