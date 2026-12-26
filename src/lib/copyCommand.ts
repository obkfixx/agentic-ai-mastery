let initialized = false;
let lastMessage = '';
const timers = new WeakMap<HTMLElement, number>();

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

function report(button: HTMLElement, ok: boolean): void {
  const tip = button.nextElementSibling as HTMLElement | null;
  const prevTimer = timers.get(button);
  if (prevTimer !== undefined) {
    window.clearTimeout(prevTimer);
  }
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');

  let message = ok ? 'Kopiert' : 'Fehler';
  if (message === lastMessage) {
    message += '\u00A0'; // Ensures VoiceOver announces repeated copy feedback
  }
  lastMessage = message;

  if (tip) {
    tip.textContent = '';
  }
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  if (tip) {
    requestAnimationFrame(() => {
      tip.textContent = message;
    });
  }

  const timer = window.setTimeout(() => {
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    if (tip) {
      tip.textContent = '';
    }
  }, 2000);
  timers.set(button, timer);
}

async function copyFromTarget(button: HTMLElement, target: HTMLElement): Promise<void> {
  const rawCopy = target.dataset.copyText;
  const text =
    rawCopy !== undefined
      ? rawCopy.trim()
      : target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
        ? target.value
        : target.innerText.trim();
  if (!text) return;

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
    } else if (!legacyCopy(text)) {
      throw new Error('Clipboard unavailable');
    }
    report(button, true);
  } catch {
    try {
      if (!legacyCopy(text)) {
        throw new Error('Fallback copy failed');
      }
      report(button, true);
    } catch {
      report(button, false);
    }
  }
}

/**
 * Registers a single global Invoker Command listener (`command="--copy"`)
 * with progressive-enhancement click fallback for browsers without `CommandEvent`.
 */
export function initCopyCommandListener(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event: Event) => {
        const cmdEvent = event as Event & {
          command?: string;
          source?: HTMLElement | null;
          target?: HTMLElement | null;
        };
        if (cmdEvent.command === '--copy' && cmdEvent.source && cmdEvent.target) {
          void copyFromTarget(cmdEvent.source, cmdEvent.target);
        }
      },
      true
    );
  } else {
    document.addEventListener('click', (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      const el = event.target as HTMLElement | null;
      const button = el?.closest<HTMLButtonElement>('button[command="--copy"]');
      if (!button) return;
      const targetId = button.getAttribute('commandfor');
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (target) {
        void copyFromTarget(button, target);
      }
    });
  }
}
