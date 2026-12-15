import {
   AGAIN_DELAY_MINUTES,
   DAY_MS,
   newLearningState,
   scheduleReview,
   type SchedulerState,
} from '../../packages/shared/src/domain/scheduler-math';
import type { ReviewResponse } from '../../packages/shared/src/domain/modes';

/**
 * The landing page's two live demos.
 *
 * The flashcard demo is not an animation: it folds real reviews through
 * `scheduleReview` from `@caly/shared`, so every interval on the page is the
 * one the app would store.
 */

type DemoCard = {
   front: string;
   back: string;
   tag: string;
   history: ReviewResponse[];
   state: SchedulerState;
};

const SEED_CARDS: Array<Pick<DemoCard, 'front' | 'back' | 'tag' | 'history'>> = [
   {
      front: 'tablinum',
      back: 'The study off the atrium where a Roman household kept its records, accounts, and archives. This app is named after it.',
      tag: 'architecture',
      history: [],
   },
   {
      front: 'compluvium',
      back: 'The square opening in the atrium roof that lets daylight and rain down into the basin below.',
      tag: 'architecture',
      history: ['good'],
   },
   {
      front: 'impluvium',
      back: 'The shallow basin set into the atrium floor to catch the rainwater falling through the roof.',
      tag: 'architecture',
      history: ['good', 'good'],
   },
   {
      front: 'lararium',
      back: 'The small shrine where the household left offerings to its guardian gods.',
      tag: 'religion',
      history: ['good', 'good', 'good'],
   },
   {
      front: 'penates',
      back: 'The household gods who watched over the pantry and the family stores.',
      tag: 'religion',
      history: ['again'],
   },
   {
      front: 'triclinium',
      back: 'The dining room, named for the three couches arranged around the table.',
      tag: 'rooms',
      history: ['hard'],
   },
   {
      front: 'cubiculum',
      back: 'A small bedroom, often used for private business as well as sleep.',
      tag: 'rooms',
      history: ['good', 'good', 'good', 'good'],
   },
   {
      front: 'insula',
      back: 'A multi-storey apartment block where most city dwellers rented their rooms.',
      tag: 'city',
      history: ['easy', 'good'],
   },
   {
      front: 'domus',
      back: 'The townhouse of a wealthy family: atrium and rooms in front, a garden peristyle behind.',
      tag: 'architecture',
      history: ['good', 'easy'],
   },
   {
      front: 'atrium',
      back: 'The entrance hall of the house, where guests waited and the household did its business.',
      tag: 'architecture',
      history: ['hard', 'hard', 'good'],
   },
];

const HISTORY_ANCHOR_DAYS = 3;

function buildDeck(now: Date): DemoCard[] {
   const anchor = new Date(now.getTime() - HISTORY_ANCHOR_DAYS * DAY_MS);
   return SEED_CARDS.map((card, index) => {
      let state = newLearningState('usr_demo', `card_demo_${index + 1}`, anchor);
      for (const response of card.history) state = scheduleReview(state, response, anchor);
      return { ...card, state };
   });
}

function formatInterval(days: number, response: ReviewResponse): string {
   if (response === 'again') return `${AGAIN_DELAY_MINUTES}m`;
   if (days < 1) return `${Math.max(1, Math.round(days * 24))}h`;
   if (days < 30) {
      const rounded = Math.round(days);
      return `${rounded}d`;
   }
   if (days < 365) return `${Math.round(days / 30)}mo`;
   return `${(days / 365).toFixed(1)}y`;
}

function formatDue(days: number): string {
   if (days < 1) {
      const minutes = Math.max(AGAIN_DELAY_MINUTES, Math.round(days * 24 * 60));
      return minutes >= 60 ? `${Math.round(minutes / 60)}h` : `${minutes}m`;
   }
   const rounded = Math.round(days);
   return `${rounded} ${rounded === 1 ? 'day' : 'days'}`;
}

function easeLabel(value: number | null): string {
   return (value ?? 0).toFixed(2);
}

function forecastBars(cards: DemoCard[], now: Date): number[] {
   const bars = Array.from({ length: 14 }, () => 0);
   for (const card of cards) {
      if (!card.state.dueAt) {
         bars[0] = (bars[0] ?? 0) + 1;
         continue;
      }
      const days = Math.floor((new Date(card.state.dueAt).getTime() - now.getTime()) / DAY_MS);
      const slot = Math.max(0, Math.min(bars.length - 1, days));
      bars[slot] = (bars[slot] ?? 0) + 1;
   }
   return bars;
}

const DAY_LABELS = [
   'today',
   '1d',
   '2d',
   '3d',
   '4d',
   '5d',
   '6d',
   '7d',
   '8d',
   '9d',
   '10d',
   '11d',
   '12d',
   '13d',
];

function initSchedulerDemo(): void {
   const root = document.querySelector<HTMLElement>('[data-demo]');
   if (!root) return;

   const now = new Date();
   const cards = buildDeck(now);
   let active = 0;
   let revealed = false;
   let graded = false;
   let pendingTimer = 0;

   const els = {
      front: root.querySelector<HTMLElement>('[data-demo-front]'),
      back: root.querySelector<HTMLElement>('[data-demo-back]'),
      tag: root.querySelector<HTMLElement>('[data-demo-tag]'),
      index: root.querySelector<HTMLElement>('[data-demo-index]'),
      phase: root.querySelector<HTMLElement>('[data-demo-phase]'),
      ease: root.querySelector<HTMLElement>('[data-demo-ease]'),
      due: root.querySelector<HTMLElement>('[data-demo-due]'),
      dueCount: root.querySelector<HTMLElement>('[data-demo-due-count]'),
      reveal: root.querySelector<HTMLButtonElement>('[data-demo-reveal]'),
      grades: root.querySelector<HTMLElement>('[data-demo-grades]'),
      result: root.querySelector<HTMLElement>('[data-demo-result]'),
      forecast: root.querySelector<HTMLElement>('[data-demo-forecast]'),
      reset: root.querySelector<HTMLButtonElement>('[data-demo-reset]'),
      flash: root.querySelector<HTMLElement>('.l-flash'),
   };

   const gradeButtons = Array.from(
      root.querySelectorAll<HTMLButtonElement>('[data-grade]'),
   ) as HTMLButtonElement[];

   function setGradesEnabled(enabled: boolean): void {
      for (const button of gradeButtons) button.disabled = !enabled;
   }

   function showResultPlaceholder(): void {
      if (!els.result) return;
      els.result.innerHTML =
         '<span class="l-demo__hint">Reveal the card, then rate it. Its next review date lands here.</span>';
   }

   /**
    * The card and the grade row keep their space in every state, so grading
    * never resizes the hero. Measure the tallest card in both states (answer
    * hidden and shown) and pin that as the flashcard's min-height.
    */
   function stabilizeFlashHeight(): void {
      const flash = els.flash;
      const front = els.front;
      const back = els.back;
      const revealButton = els.reveal;
      if (!flash || !front || !back || !revealButton) return;

      const saved = {
         front: front.textContent,
         back: back.textContent,
         backHidden: back.hidden,
         revealHidden: revealButton.hidden,
      };
      flash.style.minHeight = '';
      let tallest = 0;
      for (const card of cards) {
         front.textContent = card.front;
         back.textContent = card.back;
         back.hidden = true;
         revealButton.hidden = false;
         tallest = Math.max(tallest, flash.getBoundingClientRect().height);
         back.hidden = false;
         revealButton.hidden = true;
         tallest = Math.max(tallest, flash.getBoundingClientRect().height);
      }
      front.textContent = saved.front;
      back.textContent = saved.back;
      back.hidden = saved.backHidden;
      revealButton.hidden = saved.revealHidden;
      flash.style.minHeight = `${Math.ceil(tallest)}px`;
   }

   function dueCount(): number {
      const stamp = Date.now();
      return cards.filter(
         (card) => !card.state.dueAt || new Date(card.state.dueAt).getTime() <= stamp,
      ).length;
   }

   function renderForecast(): void {
      if (!els.forecast) return;
      const bars = forecastBars(cards, new Date());
      const max = Math.max(1, ...bars);
      els.forecast.innerHTML = bars
         .map((count, index) => {
            const height = 8 + (count / max) * 46;
            const classes = ['l-forecast__bar'];
            if (index === 0) classes.push('is-today');
            if (count === 0) classes.push('is-empty');
            return (
               `<span class="${classes.join(' ')}" style="height:${height.toFixed(1)}px" ` +
               `data-count="${count}" title="${DAY_LABELS[index]}: ${count} card${count === 1 ? '' : 's'}">` +
               `<b>${count || ''}</b></span>`
            );
         })
         .join('');
      const spoken = bars
         .map((count, index) =>
            count ? `${count} ${index === 0 ? 'today' : `on day ${index}`}` : null,
         )
         .filter(Boolean)
         .join(', ');
      els.forecast.setAttribute(
         'aria-label',
         `Cards due over the next 14 days: ${spoken || 'none'}`,
      );
   }

   function renderGrades(): void {
      const stamp = new Date();
      const card = cards[active];
      if (!card) return;
      for (const button of gradeButtons) {
         const response = button.dataset.grade as ReviewResponse;
         const next = scheduleReview(card.state, response, stamp);
         const label = button.querySelector<HTMLElement>('[data-grade-interval]');
         if (label) {
            label.textContent =
               response === 'again'
                  ? formatInterval(0, 'again')
                  : formatInterval(next.intervalDays ?? 0, response);
         }
      }
   }

   function renderCard(focusReveal = false): void {
      const card = cards[active];
      if (!card) return;
      revealed = false;
      graded = false;
      if (els.front) els.front.textContent = card.front;
      if (els.back) {
         els.back.textContent = card.back;
         els.back.hidden = true;
      }
      if (els.tag) els.tag.textContent = card.tag;
      if (els.index) els.index.textContent = `${active + 1} / ${cards.length}`;
      if (els.phase) {
         const reps = card.state.repetitions;
         els.phase.textContent = reps === 0 ? 'new' : reps > 3 ? 'mature' : 'learning';
      }
      if (els.ease) els.ease.textContent = easeLabel(card.state.ease);
      if (els.due) {
         const days = card.state.dueAt
            ? (new Date(card.state.dueAt).getTime() - Date.now()) / DAY_MS
            : 0;
         els.due.textContent = days <= 0 ? 'due now' : `due in ${formatDue(days)}`;
      }
      if (els.grades) els.grades.hidden = false;
      setGradesEnabled(false);
      if (els.reveal) els.reveal.hidden = false;
      // Only pull focus back into the demo if it started there or was dropped.
      if (focusReveal) {
         const activeEl = document.activeElement;
         const idle = !activeEl || activeEl === document.body || root.contains(activeEl);
         if (idle) els.reveal?.focus({ preventScroll: true });
      }
      showResultPlaceholder();
      if (els.dueCount) els.dueCount.textContent = String(dueCount());
      renderGrades();
      renderForecast();
   }

   function reveal(): void {
      const card = cards[active];
      if (!card || revealed || graded) return;
      revealed = true;
      if (els.back) els.back.hidden = false;
      setGradesEnabled(true);
      if (els.grades) {
         // Land focus on the grade group, not on a button: Space must not grade by accident.
         const activeEl = document.activeElement;
         if (!activeEl || activeEl === document.body || activeEl === els.reveal) {
            els.grades.focus({ preventScroll: true });
         }
      }
      if (els.reveal) els.reveal.hidden = true;
      renderGrades();
   }

   function grade(response: ReviewResponse): void {
      const card = cards[active];
      if (!card || !revealed || graded) return;
      graded = true;
      window.clearTimeout(pendingTimer);

      const before = card.state;
      const stamp = new Date();
      const next = scheduleReview(before, response, stamp);
      card.state = next;

      if (els.result) {
         const days = response === 'again' ? 0 : (next.intervalDays ?? 0);
         const due = response === 'again' ? `${AGAIN_DELAY_MINUTES}m` : `${formatDue(days)}`;
         const easeShift =
            easeLabel(before.ease) === easeLabel(next.ease)
               ? `ease ${easeLabel(next.ease)}`
               : `ease ${easeLabel(before.ease)} → ${easeLabel(next.ease)}`;
         els.result.innerHTML =
            `<strong>${response}</strong> · next review in ${due} ` +
            `<span class="l-demo__ease">${easeShift}</span>`;
      }
      setGradesEnabled(false);
      if (els.dueCount) els.dueCount.textContent = String(dueCount());
      renderForecast();

      pendingTimer = window.setTimeout(() => {
         // New and relearning cards come back later; the rest move on.
         active = (active + 1) % cards.length;
         renderCard(true);
      }, 1500);
   }

   stabilizeFlashHeight();
   if (document.fonts?.ready) {
      void document.fonts.ready.then(() => stabilizeFlashHeight());
   }
   let resizeTimer = 0;
   window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(stabilizeFlashHeight, 120);
   });

   els.reveal?.addEventListener('click', reveal);
   for (const button of gradeButtons) {
      button.addEventListener('click', () => grade(button.dataset.grade as ReviewResponse));
   }
   els.reset?.addEventListener('click', () => {
      window.clearTimeout(pendingTimer);
      cards.splice(0, cards.length, ...buildDeck(new Date()));
      active = 0;
      renderCard();
   });

   window.addEventListener('keydown', (event) => {
      const target = event.target as HTMLElement | null;
      if (target && /input|textarea|select/i.test(target.tagName)) return;
      if (event.key === ' ' && !revealed) {
         if (document.activeElement !== els.reset) {
            event.preventDefault();
            reveal();
         }
      }
      const index = ['1', '2', '3', '4'].indexOf(event.key);
      if (index >= 0) {
         const response = (['again', 'hard', 'good', 'easy'] as ReviewResponse[])[index];
         if (response) grade(response);
      }
   });

   renderCard();
}

type BossOption = { text: string; correct: boolean };

const BOSS_OPTIONS: BossOption[] = [
   { text: 'A basin that catches rainwater', correct: false },
   { text: 'A three-couch dining room', correct: false },
   { text: 'A shrine to the household gods', correct: true },
   { text: 'An apartment block for renters', correct: false },
];

function initBossDemo(): void {
   const root = document.querySelector<HTMLElement>('[data-boss]');
   if (!root) return;

   const maxHp = 5;
   let hp = maxHp;
   let lives = 3;
   let combo = 0;
   let best = 0;
   let locked = false;
   let roundTimer = 0;

   const hpSegments = Array.from(root.querySelectorAll<HTMLElement>('[data-boss-hp] span'));
   const hpBar = root.querySelector<HTMLElement>('[data-boss-hp]');
   const hearts = Array.from(root.querySelectorAll<HTMLElement>('[data-boss-life]'));
   const heartsEl = root.querySelector<HTMLElement>('[data-boss-hearts]');
   const comboEl = root.querySelector<HTMLElement>('[data-boss-combo]');
   const log = root.querySelector<HTMLElement>('[data-boss-log]');
   const options = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-boss-option]'));
   const reset = root.querySelector<HTMLButtonElement>('[data-boss-reset]');

   function setOptionsEnabled(enabled: boolean): void {
      for (const option of options) {
         option.disabled = !enabled;
         if (enabled) delete option.dataset.verdict;
      }
   }

   function render(): void {
      hpSegments.forEach((segment, index) => {
         segment.dataset.filled = index < hp ? 'true' : 'false';
      });
      hpBar?.setAttribute('aria-label', `Boss HP: ${hp} of ${maxHp}`);
      hearts.forEach((heart, index) => {
         const alive = index < lives;
         heart.dataset.lost = alive ? 'false' : 'true';
         heart.textContent = alive ? '♥' : '♡';
      });
      heartsEl?.setAttribute('aria-label', `Lives: ${Math.max(0, lives)} of 3`);
      if (comboEl) comboEl.textContent = combo > 1 ? `COMBO x${combo}` : 'COMBO x1';
      root.dataset.state = hp <= 0 ? 'won' : lives <= 0 ? 'lost' : 'fighting';
   }

   function resetRun(): void {
      window.clearTimeout(roundTimer);
      hp = maxHp;
      lives = 3;
      combo = 0;
      best = 0;
      locked = false;
      setOptionsEnabled(true);
      if (log) {
         log.textContent = 'A tough card blocks the path. Pick the right answer to chip its HP.';
      }
      render();
   }

   for (const option of options) {
      const index = Number(option.dataset.bossOption);
      option.addEventListener('click', () => {
         if (locked || hp <= 0 || lives <= 0) return;
         // One answer per round: the board settles, then the next swing unlocks.
         locked = true;
         setOptionsEnabled(false);

         const verdict = BOSS_OPTIONS[index]?.correct ? 'hit' : 'miss';
         option.dataset.verdict = verdict;
         if (verdict === 'hit') {
            hp = Math.max(0, hp - 1);
            combo += 1;
            best = Math.max(best, combo);
            if (log) {
               log.textContent =
                  hp <= 0
                     ? `Boss defeated in a ${best}-hit streak.`
                     : `Critical hit. HP ${hp}/${maxHp}.`;
            }
         } else {
            lives -= 1;
            combo = 0;
            if (log) {
               log.textContent =
                  lives <= 0
                     ? 'Out of lives. The weak card wins this round.'
                     : `Miss. The boss hits back: ${lives} ${lives === 1 ? 'life' : 'lives'} left.`;
            }
         }
         render();

         if (hp > 0 && lives > 0) {
            roundTimer = window.setTimeout(() => {
               locked = false;
               setOptionsEnabled(true);
            }, 900);
         } else if (log) {
            log.textContent += ' Press INSERT COIN to reset.';
         }
      });
   }

   reset?.addEventListener('click', resetRun);
   resetRun();
}

export function initLandingCopy(): void {
   const button = document.querySelector<HTMLElement>('[data-copy-install]');
   const code = document.querySelector<HTMLElement>('[data-install-code]');
   if (!button || !code) return;
   button.addEventListener('click', async () => {
      const text = (code.textContent ?? '').trim();
      try {
         await navigator.clipboard.writeText(text);
         button.textContent = 'copied';
         window.setTimeout(() => (button.textContent = 'copy'), 1500);
      } catch {
         /* clipboard denied: leave the label unchanged */
      }
   });
}

function initGallery(): void {
   const gallery = document.querySelector<HTMLElement>('[data-gallery]');
   const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]');
   if (!gallery || !dialog) return;

   const shots = Array.from(gallery.querySelectorAll<HTMLButtonElement>('[data-shot]'));
   const image = dialog.querySelector<HTMLImageElement>('[data-lightbox-img]');
   const caption = dialog.querySelector<HTMLElement>('[data-lightbox-caption]');
   const counter = dialog.querySelector<HTMLElement>('[data-lightbox-count]');
   const closeButton = dialog.querySelector<HTMLButtonElement>('[data-lightbox-close]');
   let current = 0;

   function show(index: number): void {
      current = (index + shots.length) % shots.length;
      const trigger = shots[current];
      const skin =
         document.documentElement.dataset.ui === 'pixel' ? '.l-shot-pixel' : '.l-shot-clean';
      const source =
         trigger?.querySelector<HTMLImageElement>(skin) ??
         trigger?.querySelector<HTMLImageElement>('img');
      if (image && source) {
         image.src = source.currentSrc || source.src;
         image.alt = source.alt;
      }
      if (caption && trigger) caption.textContent = trigger.dataset.caption ?? '';
      if (counter) counter.textContent = `${current + 1} / ${shots.length}`;
   }

   function open(index: number): void {
      show(index);
      if (typeof dialog.showModal === 'function') {
         dialog.showModal();
      } else {
         dialog.setAttribute('open', '');
      }
      closeButton?.focus({ preventScroll: true });
   }

   function close(): void {
      if (typeof dialog.close === 'function') {
         dialog.close();
      } else {
         dialog.removeAttribute('open');
      }
   }

   shots.forEach((shot, index) => shot.addEventListener('click', () => open(index)));
   closeButton?.addEventListener('click', close);
   dialog.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => show(current - 1));
   dialog.querySelector('[data-lightbox-next]')?.addEventListener('click', () => show(current + 1));

   // A click on the dialog element itself lands on the backdrop or the page padding.
   dialog.addEventListener('click', (event) => {
      if (event.target === dialog) close();
   });

   dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
         event.preventDefault();
         show(current - 1);
      } else if (event.key === 'ArrowRight') {
         event.preventDefault();
         show(current + 1);
      }
   });
}

const REVEAL_SELECTOR = [
   '.l-hero__grid > div',
   '.l-demo',
   '.l-section__head',
   '.l-loop > *',
   '.l-modes__wrap',
   '.l-cabinet',
   '.l-arcade__copy',
   '.l-owns > *',
   '.l-skins__copy',
   '.l-samples',
   '.l-gallery',
   '.l-install',
   '.l-steps',
   '.l-agent__copy',
   '.l-chat',
   '.l-paths > *',
].join(',');

function initReveal(): void {
   const items = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
   if (!document.documentElement.classList.contains('js-reveal')) return;
   if (!('IntersectionObserver' in window)) {
      for (const item of items) item.classList.add('is-inview');
      return;
   }
   const observer = new IntersectionObserver(
      (entries) => {
         for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-inview');
            observer.unobserve(entry.target);
         }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.01 },
   );
   for (const item of items) observer.observe(item);
}

export function initLanding(): void {
   initSchedulerDemo();
   initBossDemo();
   initGallery();
   initLandingCopy();
   initReveal();
}
