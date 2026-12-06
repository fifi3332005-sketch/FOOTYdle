const wyczyscPodpowiedzi = (() => {
    const pole = document.getElementById("nazwaKlubu");
    const lista = document.getElementById("podpowiedzi");
    let aktywnyIndeks = -1;
    let metodaSterowania = null;
    let pozycjaMyszy = null;

    function podswietl(indeks) {
        lista.children[aktywnyIndeks]?.setAttribute("aria-selected", "false");
        aktywnyIndeks = indeks;

        const opcja = lista.children[aktywnyIndeks];
        if (opcja) {
            opcja.setAttribute("aria-selected", "true");
            pole.setAttribute("aria-activedescendant", opcja.id);
        } else {
            pole.removeAttribute("aria-activedescendant");
        }
    }

    pole.addEventListener("keydown", zdarzenie => {
        const { key, isComposing } = zdarzenie;
        const liczbaOpcji = lista.children.length;
        if (isComposing || !liczbaOpcji) {
            return;
        }

        if (key === "Enter" && aktywnyIndeks !== -1) {
            zdarzenie.preventDefault();
            lista.children[aktywnyIndeks].click();
        } else if (key === "ArrowDown" || key === "ArrowUp") {
            zdarzenie.preventDefault();
            metodaSterowania = "keyboard";
            const kierunek = key === "ArrowDown" ? 1 : -1;
            const poczatek = aktywnyIndeks === -1 && kierunek < 0 ? 0 : aktywnyIndeks;
            podswietl((poczatek + kierunek + liczbaOpcji) % liczbaOpcji);
            przewinDoPodpowiedzi(lista, lista.children[aktywnyIndeks]);
        }
    });

    document.addEventListener("pointermove", zdarzenie => {
        if (zdarzenie.pointerType !== "mouse") {
            return;
        }

        // Przewinięcie lub zmiana układu może zmienić cel zdarzenia bez ruchu kursora.
        const { clientX, clientY, movementX, movementY } = zdarzenie;
        const przesunieta = pozycjaMyszy
            ? clientX !== pozycjaMyszy.x || clientY !== pozycjaMyszy.y
            : Boolean(movementX || movementY);
        pozycjaMyszy = { x: clientX, y: clientY };

        if (!przesunieta || !lista.contains(zdarzenie.target)) {
            return;
        }

        metodaSterowania = "mouse";
        const opcja = zdarzenie.target.closest(".podpowiedz");
        podswietl(Array.prototype.indexOf.call(lista.children, opcja));
    });

    lista.addEventListener("pointerleave", zdarzenie => {
        if (zdarzenie.pointerType === "mouse" && metodaSterowania === "mouse") {
            podswietl(-1);
        }
    });

    return () => {
        podswietl(-1);
        pole.setAttribute("aria-expanded", "false");
        lista.replaceChildren();
    };
})();

function przewinDoPodpowiedzi(lista, podpowiedz) {
    const goraListy = lista.getBoundingClientRect().top + lista.clientTop;
    const obszarPodpowiedzi = podpowiedz.getBoundingClientRect();
    const dolListy = goraListy + lista.clientHeight;
    const przesuniecieWGore = obszarPodpowiedzi.top - goraListy;
    const przesuniecieWDol = obszarPodpowiedzi.bottom - dolListy;

    lista.scrollTop += Math.min(0, przesuniecieWGore) || Math.max(0, przesuniecieWDol);
}
