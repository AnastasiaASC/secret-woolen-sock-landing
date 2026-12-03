const stage = document.querySelector('.stage');
const scene = stage?.querySelector('.stage-scene');
const toggle = document.querySelector('.motion-toggle, .page-motion-toggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
let paused = false;
let frame = 0;

function resetScene() {
    cancelAnimationFrame(frame);
    frame = 0;
    scene?.style.removeProperty('--shift-x');
    scene?.style.removeProperty('--shift-y');
}

function syncMotion() {
    toggle.hidden = reducedMotion.matches;
    toggle.setAttribute('aria-pressed', String(paused));
    document.documentElement.toggleAttribute('data-paused', paused);
    resetScene();
}

toggle.addEventListener('click', () => {
    paused = !paused;
    syncMotion();
});
reducedMotion.addEventListener('change', syncMotion);
finePointer.addEventListener('change', resetScene);
stage?.addEventListener('pointerleave', resetScene);
stage?.addEventListener('pointermove', ({ clientX, clientY, pointerType }) => {
    if (paused || reducedMotion.matches || !finePointer.matches || pointerType !== 'mouse') return;

    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
        const { left, top, width, height } = stage.getBoundingClientRect();
        scene.style.setProperty('--shift-x', `${((clientX - left) / width - .5) * 16}px`);
        scene.style.setProperty('--shift-y', `${((clientY - top) / height - .5) * 12}px`);
    });
});
syncMotion();

const snowLayers = [
    { selector: '.snow-far', count: 20, size: 2, seconds: 14, brightness: .58 },
    { selector: '.snow-middle', count: 16, size: 3, seconds: 10, brightness: .82 },
    { selector: '.snow-near', count: 11, size: 4, seconds: 7, brightness: .93 },
];

for (const [depth, layer] of snowLayers.entries()) {
    if (!scene) break;
    const sheet = scene.querySelector(layer.selector);
    const flakes = document.createDocumentFragment();

    for (let index = 0; index < layer.count; index++) {
        const flake = document.createElement('span');
        const crystal = depth > 0 && index % 4 === 1;
        const duration = layer.seconds + ((index * 7) % 8) * .64;
        flake.className = crystal ? 'flake crystal' : 'flake';
        if (crystal) flake.textContent = depth === 2 ? '❄' : '✧';
        flake.style.setProperty('--x', `${5 + ((index * 37 + depth * 13) % 89)}%`);
        flake.style.setProperty('--size', `${crystal ? 10 + depth * 2 : layer.size + index % 3}px`);
        flake.style.setProperty('--duration', `${duration}s`);
        flake.style.setProperty('--delay', `${-duration * (((index * 43 + depth * 19) % 97) / 97)}s`);
        flake.style.setProperty('--wind', `${((index * 11) % 43) - 21}px`);
        flake.style.setProperty('--brightness', layer.brightness);
        flakes.append(flake);
    }

    sheet.append(flakes);
    new ResizeObserver(([entry]) => {
        sheet.style.setProperty('--fall', `${entry.contentRect.height + 16}px`);
    }).observe(sheet);
}

const certificateLink = document.querySelector('.certificate-open');
const certificateDialog = document.querySelector('.certificate-dialog');

if (typeof certificateDialog?.showModal === 'function') {
    certificateLink.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

        event.preventDefault();
        const imageTemplate = certificateDialog.querySelector('template');
        if (imageTemplate) imageTemplate.replaceWith(imageTemplate.content.cloneNode(true));
        certificateDialog.showModal();
    });
    certificateDialog.addEventListener('close', () => certificateLink.focus());
}

for (const [index, title] of [...document.querySelectorAll('.section-title, .letter-opening')].entries()) {
    const lettering = document.createElement('span');
    lettering.className = 'title-lettering';
    lettering.append(...title.childNodes);
    const text = lettering.textContent.trim();
    title.append(lettering);

    for (const effect of ['ice-near', 'ice-far', 'silver-sweep']) {
        const reflection = document.createElement('span');
        reflection.className = `title-reflection ${effect}`;
        reflection.setAttribute('aria-hidden', 'true');
        reflection.textContent = text;
        title.append(reflection);
    }

    title.style.setProperty('--glint-phase', `${-index * 2.73}s`);
    title.style.setProperty('--glint-place', `${18 + (index * 19) % 46}%`);
}

if ('IntersectionObserver' in window) {
    const viewport = new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.toggleAttribute('data-outside', !entry.isIntersecting);
    }, { threshold: 0.01 });
    for (const element of document.querySelectorAll(
        '.stage-scene, .season-actor, .review-motion, .book-companion, .section-title, .letter-opening, .winter-gold, .snow-button'
    )) {
        element.setAttribute('data-outside', '');
        viewport.observe(element);
    }
}
