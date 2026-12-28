import { useEffect, useRef, useState } from "../vendor/hooks.mjs";
import { html } from "./html.js";
import { About } from "./about.js";
import { Icon } from "./icons.js";
import { isDesktop, savePdf } from "./desktop.js";
import { CENTERS, MAX_CARDS, MAX_GRID, MIN_CARDS, MIN_GRID } from "./constants.js";

export const Header = () => html`
  <header>
    <div class="brand">
      <img src="logo.png" alt="" width="40" height="40" />
      <div>
        <h1>Generador de cartones de bingo</h1>
        <p>PDF al instante, sin servidores ni registro</p>
      </div>
      <${About} />
    </div>
  </header>
`;

export const Footer = () => html`
  <footer>
    <p>Todo se genera en tu navegador: los cartones nunca viajan a un servidor.</p>
    <p class="credits">
      Iconos de <a href="https://phosphoricons.com">Phosphor</a> (MIT). Dibujos de${" "}
      <a href="https://openmoji.org">OpenMoji</a>${" "}
      (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>).${" "}
      Hecho por bioodev.
    </p>
  </footer>
`;

const PRESETS = [3, 4, 5];

export const BingoForm = ({ initialValue, initialGrid, initialCenter, onSubmit, busy }) => {
  const [numberOfCards, setNumberOfCards] = useState(initialValue);
  const value = Number(numberOfCards);
  // Un error se muestra al salir del campo o al enviar, no en cada tecla
  const [touched, setTouched] = useState({ count: false, grid: false });
  const countRef = useRef(null);
  const gridRef = useRef(null);
  const isValid = Number.isInteger(value) && value >= MIN_CARDS && value <= MAX_CARDS;
  const [custom, setCustom] = useState(!PRESETS.includes(initialGrid));
  const [gridSize, setGridSize] = useState(initialGrid);
  const grid = Number(gridSize);
  const isGridValid = Number.isInteger(grid) && grid >= MIN_GRID && grid <= MAX_GRID;
  const showCountError = touched.count && !isValid;
  const showGridError = touched.grid && !isGridValid;

  const [center, setCenter] = useState(initialCenter);
  const hasCenter = !isGridValid || grid % 2 === 1;

  const handleGridChoice = (event) => {
    const choice = event.currentTarget.value;
    setCustom(choice === "custom");
    if (choice !== "custom") setGridSize(Number(choice));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setTouched({ count: true, grid: true });
    if (!isValid) return countRef.current.focus();
    if (!isGridValid) return gridRef.current.focus();
    if (!busy) onSubmit(value, grid, center);
  };

  return html`
    <form class="card" onSubmit=${handleSubmit} novalidate>
      <h2>¿Cuántos cartones necesitas?</h2>
      <p class="hint">
        Entre ${MIN_CARDS} y ${MAX_CARDS}. Se generan al azar, uno por página.
      </p>

      <label for="numberOfCards"><${Icon} name="cards" />Número de cartones</label>
      <input
        id="numberOfCards"
        type="number"
        min=${MIN_CARDS}
        max=${MAX_CARDS}
        step="1"
        value=${numberOfCards}
        ref=${countRef}
        required
        inputmode="numeric"
        autocomplete="off"
        aria-invalid=${showCountError}
        aria-describedby=${showCountError ? "countError" : undefined}
        onInput=${(event) => {
          setTouched((t) => ({ ...t, count: false }));
          setNumberOfCards(event.currentTarget.value);
        }}
        onBlur=${() => setTouched((t) => ({ ...t, count: true }))}
      />

      <p class="field-error" id="countError" aria-live="polite">
        ${showCountError ? `Escribe un número entero entre ${MIN_CARDS} y ${MAX_CARDS}.` : ""}
      </p>

      <label class="spaced" for="gridChoice"><${Icon} name="grid" />Tamaño del cartón</label>
      <select id="gridChoice" value=${custom ? "custom" : String(grid)} onChange=${handleGridChoice}>
        ${PRESETS.map((n) => html`<option value=${String(n)}>${n} x ${n}</option>`)}
        <option value="custom">Personalizado</option>
      </select>

      ${custom &&
      html`<label class="spaced" for="gridSize">Casillas por lado</label>
        <input
          id="gridSize"
          type="number"
          min=${MIN_GRID}
          max=${MAX_GRID}
          step="1"
          value=${gridSize}
          ref=${gridRef}
          required
          inputmode="numeric"
          autocomplete="off"
          aria-invalid=${showGridError}
          aria-describedby=${showGridError ? "gridError" : undefined}
          onInput=${(event) => {
            setTouched((t) => ({ ...t, grid: false }));
            setGridSize(event.currentTarget.value);
          }}
          onBlur=${() => setTouched((t) => ({ ...t, grid: true }))}
        />`}
      <p class="field-error" id="gridError" aria-live="polite">
        ${showGridError ? `Escribe un número entero entre ${MIN_GRID} y ${MAX_GRID}.` : ""}
      </p>

      <fieldset disabled=${!hasCenter}>
        <legend>Dibujo del centro</legend>
        <div class="centers">
          ${CENTERS.map(
            (option) => html`<label class="center-option" title=${option.label}>
              <input
                type="radio"
                name="center"
                value=${option.id}
                checked=${center === option.id}
                onChange=${() => setCenter(option.id)}
              />
              <img src=${option.image} alt=${option.label} width="32" height="32" />
            </label>`
          )}
        </div>
        ${!hasCenter && html`<p class="note">Los tamaños pares no tienen casilla central.</p>`}
      </fieldset>

      <!-- preventDefault: si el campo perdiera el foco, su error movería el botón y se perdería el clic -->
      <button
        type="submit"
        class="button"
        disabled=${busy}
        onMouseDown=${(event) => event.preventDefault()}
      >
        <${Icon} name="dice" />${busy ? "Generando PDF…" : "Generar cartones"}
      </button>

      ${busy && html`<p class="wait" role="status">Generar 100 cartones puede tardar unos segundos.</p>`}
    </form>
  `;
};

// La ventana de escritorio no descarga ni abre pestañas: se guarda con un diálogo
const SaveButton = ({ pdfUrl, fileName }) => {
  const [status, setStatus] = useState("");

  const save = async () => {
    setStatus("");
    try {
      if (await savePdf(pdfUrl, fileName)) setStatus("PDF guardado.");
    } catch (err) {
      console.error(err);
      setStatus("No se pudo guardar el PDF. Intenta de nuevo.");
    }
  };

  return html`
    <button type="button" class="button" onClick=${save}>
      <${Icon} name="download" />Guardar PDF
    </button>
    <p class="note" role="status">${status}</p>
  `;
};

export const Result = ({ pdfUrl, fileName, count, onReset, onRegenerate }) => {
  // El formulario desaparece: se lleva el foco al resultado
  const titleRef = useRef(null);
  useEffect(() => titleRef.current.focus(), []);

  return html`
  <div class="card result">
    <div class="check"><${Icon} name="done" /></div>
    <h2 ref=${titleRef} tabindex="-1">${count} ${count === 1 ? "cartón listo" : "cartones listos"}</h2>
    <p class="hint">${isDesktop()
        ? "Guarda el archivo y ábrelo para imprimir."
        : "El archivo se generó en tu navegador. Descárgalo o ábrelo para imprimir."}</p>

    ${isDesktop()
      ? html`<${SaveButton} pdfUrl=${pdfUrl} fileName=${fileName} />`
      : html`
      <a class="button" href=${pdfUrl} download=${fileName}><${Icon} name="download" />Descargar PDF</a>
      <a class="button secondary" href=${pdfUrl} target="_blank" rel="noreferrer">
        <${Icon} name="open" />Abrir en una pestaña
      </a>
        `}

    <div class="actions">
      <button type="button" class="link" onClick=${onRegenerate}>
        <${Icon} name="again" />Generar otros ${count}
      </button>
      <button type="button" class="link muted" onClick=${onReset}>
        <${Icon} name="change" />Cambiar cantidad
      </button>
    </div>
  </div>
`;
};
