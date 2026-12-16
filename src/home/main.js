import '../styles/base.css';
import '../styles/home.css';
import { initScroll } from '../ui/scroll.js';
import { mountHeader } from '../ui/header.js';
import { bindDemoCtas } from '../ui/demo-cta.js';
import { heroMarkup, initHero } from './hero.js';
import { showcaseMarkup, initShowcase } from './showcase.js';
import { quizMarkup, initQuiz } from './quiz-ui.js';
import { restMarkup, initRest } from './rest.js';

const BASE = import.meta.env.BASE_URL;
const app = document.getElementById('app');
app.innerHTML = heroMarkup() + showcaseMarkup(BASE) + quizMarkup() + restMarkup(BASE);

mountHeader(BASE);
bindDemoCtas();
const { lenis } = initScroll();
initHero(app.querySelector('.hero'), BASE);
initShowcase(app.querySelector('.showcase'));
initQuiz(app.querySelector('.quiz'), BASE);
initRest(app);

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || !lenis) return;
  const t = document.querySelector(a.getAttribute('href'));
  if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -70 }); }
});
