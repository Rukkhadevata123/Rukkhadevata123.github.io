(() => {
    const hero = document.querySelector('[data-folio="hero"]');
    if (!hero) return;

    const header = document.querySelector('[data-folio="header"]');
    function updateHeader() {
        header.classList.toggle('over-photo', window.scrollY < 32);
    }
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    // Folio replaces the fallback image once Bing has loaded. Read it on demand.
    if (!window.HTMLDialogElement) return;
    const expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'cover-expand';
    expand.title = '查看完整壁纸';
    expand.setAttribute('aria-label', expand.title);
    expand.setAttribute('aria-haspopup', 'dialog');
    expand.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>
    </svg>`;
    hero.append(expand);

    const dialog = document.createElement('dialog');
    dialog.className = 'cover-view';
    dialog.setAttribute('aria-label', '首页壁纸');
    dialog.innerHTML = `<img alt="">
        <button type="button" class="cover-close" aria-label="关闭壁纸" autofocus>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
        </button>`;
    document.body.append(dialog);
    const photo = dialog.querySelector('img');

    expand.addEventListener('click', () => {
        const image = hero.querySelector('.hero-background');
        if (!image?.naturalWidth) return;
        photo.src = image.currentSrc;
        const credit = hero.querySelector('.hero-credit');
        photo.alt = credit.hidden ? '暮色里的花火' : credit.textContent;
        dialog.querySelector('p')?.remove();
        if (!credit.hidden) dialog.append(credit.cloneNode(true));
        dialog.showModal();
    });
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
        photo.removeAttribute('src');
        expand.focus({ preventScroll: true });
    });
})();
