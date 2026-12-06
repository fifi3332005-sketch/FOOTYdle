const historiaOdpowiedzi = document.getElementById("historia");
const widocznyObszarGry = window.visualViewport;
const widokMobilny = matchMedia("(max-width: 768px), (max-height: 540px) and (hover: none) and (pointer: coarse)");
const dokumentGry = document.documentElement;
const poleKlawiatury = document.getElementById("nazwaKlubu");
let wysokoscBezKlawiatury;
let szerokoscWidokuKlawiatury;
let pokazNajnowszaPoZamknieciu = false;
let zablokujStronePoZamknieciu = false;

function dopasujWysokoscHistorii() {
    if (dokumentGry.hasAttribute("data-klawiatura-otwarta")) {
        return;
    }

    const dolEkranu = widocznyObszarGry
        ? widocznyObszarGry.offsetTop + widocznyObszarGry.height
        : window.innerHeight;
    const goraHistorii = historiaOdpowiedzi.getBoundingClientRect().top;
    const dolnyOdstep = parseFloat(getComputedStyle(document.body).paddingBottom);
    const wolneMiejsce = Math.max(0, dolEkranu - goraHistorii - dolnyOdstep);
    historiaOdpowiedzi.style.setProperty("--wysokosc-historii", `${wolneMiejsce}px`);
}

function dodajWierszHistorii(wiersz) {
    historiaOdpowiedzi.prepend(wiersz);
    const liczbaOdpowiedzi = historiaOdpowiedzi.children.length;

    const klawiaturaOtwarta = dokumentGry.hasAttribute("data-klawiatura-otwarta");

    if (liczbaOdpowiedzi === 4) {
        if (klawiaturaOtwarta) {
            zablokujStronePoZamknieciu = true;
        } else {
            window.scrollTo(0, 0);
        }
        historiaOdpowiedzi.tabIndex = 0;
        dopasujWysokoscHistorii();

        window.addEventListener("resize", dopasujWysokoscHistorii);
        widocznyObszarGry?.addEventListener("resize", dopasujWysokoscHistorii);
        widocznyObszarGry?.addEventListener("scroll", dopasujWysokoscHistorii);

        const obserwator = new ResizeObserver(dopasujWysokoscHistorii);
        for (const element of document.querySelectorAll(".gora-gry, .panel-wpisywania, .naglowki")) {
            obserwator.observe(element);
        }
    }

    if (liczbaOdpowiedzi >= 4) {
        if (klawiaturaOtwarta) {
            pokazNajnowszaPoZamknieciu = true;
        } else {
            historiaOdpowiedzi.scrollTop = 0;
        }
    }
}

function zmierzWidokBezKlawiatury() {
    wysokoscBezKlawiatury = Math.max(window.innerHeight, widocznyObszarGry?.height ?? 0);
    szerokoscWidokuKlawiatury = widocznyObszarGry?.width;
}

function aktualizujStanKlawiatury() {
    const bylaOtwarta = dokumentGry.hasAttribute("data-klawiatura-otwarta");
    const poleAktywne = document.activeElement === poleKlawiatury;

    if ((!poleAktywne && !bylaOtwarta) || widocznyObszarGry?.width !== szerokoscWidokuKlawiatury) {
        zmierzWidokBezKlawiatury();
    }

    // Pasek przeglądarki również zmienia wysokość widoku, ale zajmuje mniej miejsca niż klawiatura.
    const otwarta = widokMobilny.matches && (poleAktywne || bylaOtwarta) &&
        (widocznyObszarGry ? wysokoscBezKlawiatury - widocznyObszarGry.height >= 80 : poleAktywne);

    if (otwarta === bylaOtwarta) {
        return;
    }

    dokumentGry.toggleAttribute("data-klawiatura-otwarta", otwarta);
    if (otwarta) {
        document.addEventListener("touchmove", zablokujGestPozaPodpowiedziami, { passive: false });
    } else {
        document.removeEventListener("touchmove", zablokujGestPozaPodpowiedziami);
        // Android może zamknąć klawiaturę, pozostawiając fokus na polu.
        zamknijKlawiatureMobilna();
        if (zablokujStronePoZamknieciu) {
            window.scrollTo(0, 0);
            zablokujStronePoZamknieciu = false;
        }
        if (historiaOdpowiedzi.children.length >= 4) {
            dopasujWysokoscHistorii();
        }
        if (pokazNajnowszaPoZamknieciu) {
            historiaOdpowiedzi.scrollTop = 0;
            pokazNajnowszaPoZamknieciu = false;
        }
    }
}

function zamknijKlawiatureMobilna() {
    if (widokMobilny.matches) {
        poleKlawiatury.blur();
    }
}

zmierzWidokBezKlawiatury();
poleKlawiatury.addEventListener("focus", () => {
    if (!dokumentGry.hasAttribute("data-klawiatura-otwarta")) {
        zmierzWidokBezKlawiatury();
    }
    aktualizujStanKlawiatury();
});
poleKlawiatury.addEventListener("blur", aktualizujStanKlawiatury);
widocznyObszarGry?.addEventListener("resize", aktualizujStanKlawiatury);
widokMobilny.addEventListener("change", aktualizujStanKlawiatury);

function zablokujGestPozaPodpowiedziami(zdarzenie) {
    if (!zdarzenie.target.closest("#podpowiedzi")) {
        zdarzenie.preventDefault();
    }
}
