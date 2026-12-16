import '../styles/base.css';
import '../styles/home.css';
import { initScroll } from '../ui/scroll.js';
import { mountBanner } from '../ui/banner.js';
import { mountHeader } from '../ui/header.js';
import { bindDemoCtas } from '../ui/demo-cta.js';

const BASE = import.meta.env.BASE_URL;
mountHeader(BASE);
mountBanner();
bindDemoCtas();
initScroll();
