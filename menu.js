const tytulMenu = document.getElementById("tytul-menu");
const trybyGlowne = document.getElementById("tryby-glowne");
const podmenuTrybow = document.getElementById("podmenu-trybow");
const otworzPodmenu = document.getElementById("otworz-podmenu");
const wrocDoMenu = document.getElementById("wroc-do-menu");
const wrocDoMenuMobilny = document.getElementById("wroc-do-menu-mobilny");
const ograniczRuch = matchMedia("(prefers-reduced-motion: reduce)");

let trwaPrzejscie = false;

async function przelaczMenu(pokazPodmenu) {
    if (trwaPrzejscie || pokazPodmenu === !podmenuTrybow.hidden) {
        return;
    }

    trwaPrzejscie = true;
    const stareMenu = pokazPodmenu ? trybyGlowne : podmenuTrybow;
    const noweMenu = pokazPodmenu ? podmenuTrybow : trybyGlowne;
    const animuj = !ograniczRuch.matches && typeof stareMenu.animate === "function";

    try {
        const zanikanie = animuj
            ? stareMenu.animate(
                [{ opacity: 1 }, { opacity: 0 }],
                { duration: 150, easing: "ease-in", fill: "forwards" }
            )
            : null;
        await zanikanie?.finished.catch(() => {});

        stareMenu.hidden = true;
        zanikanie?.cancel();
        tytulMenu.hidden = pokazPodmenu;
        noweMenu.hidden = false;
        otworzPodmenu.setAttribute("aria-expanded", String(pokazPodmenu));

        const przyciskPowrotu = wrocDoMenuMobilny.offsetWidth ? wrocDoMenuMobilny : wrocDoMenu;
        (pokazPodmenu ? przyciskPowrotu : otworzPodmenu).focus({ preventScroll: true });

        if (animuj) {
            const kafelki = noweMenu.querySelectorAll(".kafelek");
            const animacje = Array.from(kafelki, (kafelek, indeks) => kafelek.animate(
                [{ opacity: 0 }, { opacity: 1 }],
                { duration: 200, delay: indeks * 65, easing: "ease-out", fill: "backwards" }
            ));
            const zakonczenieAnimacji = Promise.allSettled(animacje.map(animacja => animacja.finished));
            if (!pokazPodmenu || przyciskPowrotu !== wrocDoMenuMobilny) {
                await zakonczenieAnimacji;
            }
        }
    } finally {
        trwaPrzejscie = false;
    }
}

otworzPodmenu.addEventListener("click", () => przelaczMenu(true));
wrocDoMenu.addEventListener("click", () => przelaczMenu(false));
wrocDoMenuMobilny.addEventListener("click", () => przelaczMenu(false));

