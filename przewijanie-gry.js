const historiaOdpowiedzi = document.getElementById("historia");
const widocznyObszarGry = window.visualViewport;

function dopasujWysokoscHistorii() {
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

    if (liczbaOdpowiedzi === 4) {
        window.scrollTo(0, 0);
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
        historiaOdpowiedzi.scrollTop = 0;
    }
}
