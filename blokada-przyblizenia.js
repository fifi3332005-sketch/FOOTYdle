// Safari może ignorować limity skali z metatagu viewport.
document.addEventListener("gesturestart", zdarzenie => zdarzenie.preventDefault(), { passive: false });

document.addEventListener("wheel", zdarzenie => {
    if (zdarzenie.ctrlKey) {
        zdarzenie.preventDefault();
    }
}, { passive: false });

document.addEventListener("keydown", zdarzenie => {
    if ((zdarzenie.ctrlKey || zdarzenie.metaKey) &&
        ["+", "=", "-", "_"].includes(zdarzenie.key)) {
        zdarzenie.preventDefault();
    }
});
