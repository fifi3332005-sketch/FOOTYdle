(() => {
    const root = document.documentElement;
    const obrazy = new Map();
    const czasMaksymalny = 8000;
    const czasOdsloniecia = 250;

    function zaladujObraz(sciezka) {
        const url = new URL(sciezka, document.baseURI).href;
        if (!obrazy.has(url)) {
            const obraz = new Image();
            const gotowy = new Promise((resolve, reject) => {
                obraz.onload = () => resolve();
                obraz.onerror = () => reject(new Error(`Nie udało się wczytać obrazu: ${url}`));
                obraz.src = url;
            }).then(() => obraz.decode());
            obrazy.set(url, gotowy);
        }
        return obrazy.get(url);
    }

    function czekajNaZasob(element) {
        if (!element || element.hasAttribute("data-gotowe")) {
            return Promise.resolve();
        }
        return new Promise(resolve => {
            element.addEventListener("load", resolve, { once: true });
            element.addEventListener("error", resolve, { once: true });
        });
    }

    const obrazyStrony = Array.from(document.querySelectorAll('link[rel="preload"][as="image"]'))
        .filter(link => !link.media || matchMedia(link.media).matches)
        .map(link => zaladujObraz(link.href));

    const strukturaGotowa = new Promise(resolve => {
        if (document.readyState === "complete") {
            resolve();
        } else {
            document.addEventListener("DOMContentLoaded", resolve, { once: true });
        }
    });

    async function odslonStrone() {
        let timer;
        const limit = new Promise(resolve => {
            timer = setTimeout(() => resolve(null), czasMaksymalny);
        });
        const zasoby = Promise.allSettled([
            ...obrazyStrony,
            czekajNaZasob(document.querySelector("script[data-ikony]"))
                .then(() => globalThis.lucide?.createIcons()),
            czekajNaZasob(document.querySelector("link[data-czcionki]")).then(async () => {
                await document.fonts.load('400 16px "Press Start 2P"');
                await document.fonts.ready;
            }),
            strukturaGotowa.then(async () => {
                const grafikiGry = (await globalThis.footydleGrafikiGry) ?? [];
                const wyniki = await Promise.allSettled(grafikiGry.map(zaladujObraz));
                wyniki.forEach(wynik => {
                    if (wynik.status === "rejected") console.warn(wynik.reason);
                });
            })
        ]);
        const wyniki = await Promise.race([zasoby, limit]);
        clearTimeout(timer);
        if (wyniki) {
            wyniki.forEach(wynik => {
                if (wynik.status === "rejected") console.warn(wynik.reason);
            });
        } else {
            console.warn("FOOTYdle: upłynął limit wstępnego ładowania.");
        }

        const ograniczRuch = matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (root.hasAttribute("data-ladowanie") && !ograniczRuch) {
            root.setAttribute("data-zaladowane", "");
            root.removeAttribute("data-ladowanie");
            await new Promise(resolve => setTimeout(resolve, czasOdsloniecia));
            root.removeAttribute("data-zaladowane");
        } else {
            root.removeAttribute("data-ladowanie");
        }
    }

    globalThis.footydleGotowe = odslonStrone().catch(error => {
        root.removeAttribute("data-ladowanie");
        root.removeAttribute("data-zaladowane");
        console.warn("FOOTYdle: błąd wstępnego ładowania.", error);
    });
})();
