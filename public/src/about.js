import { useEffect, useRef } from "../vendor/hooks.mjs";
import { html } from "./html.js";

export const VERSION = "2.0.0";

export const About = () => {
  const dialogRef = useRef(null);

  // Safari no soporta closedby: cerrar al hacer clic fuera del cuadro
  useEffect(() => {
    const dialog = dialogRef.current;
    if ("closedBy" in HTMLDialogElement.prototype) return;
    const closeOnBackdrop = (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      const inside =
        event.clientX >= box.left && event.clientX <= box.right &&
        event.clientY >= box.top && event.clientY <= box.bottom;
      if (!inside) dialog.close();
    };
    dialog.addEventListener("click", closeOnBackdrop);
    return () => dialog.removeEventListener("click", closeOnBackdrop);
  }, []);

  return html`
    <button type="button" class="about-button" onClick=${() => dialogRef.current.showModal()}>
      Acerca de
    </button>
    <dialog ref=${dialogRef} closedby="any" aria-labelledby="aboutTitle">
      <h2 id="aboutTitle">Acerca de</h2>
      <p><strong>Generador de cartones de bingo</strong> ${VERSION}</p>
      <p>Cartones en PDF, sin servidor ni registro.</p>
      <p class="signature">Hecho por bioodev</p>
      <p>
        <a href="https://github.com/bioodev" target="_blank" rel="noreferrer">github.com/bioodev</a>
        ${" · "}
        <a href="https://github.com/bioodev/bingo-cards-generator" target="_blank" rel="noreferrer">Código fuente</a>
      </p>
      <p class="hint">Licencia MIT. Iconos de Phosphor (MIT). Dibujos de OpenMoji (CC BY-SA 4.0).</p>
      <form method="dialog">
        <button class="button">Cerrar</button>
      </form>
    </dialog>
  `;
};
