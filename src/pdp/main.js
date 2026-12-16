import '../styles/base.css';
import '../styles/pdp.css';
import { initScroll } from '../ui/scroll.js';
import { mountHeader } from '../ui/header.js';
import { bindDemoCtas } from '../ui/demo-cta.js';

const BASE = import.meta.env.BASE_URL;
mountHeader(BASE);
bindDemoCtas();
initScroll();
