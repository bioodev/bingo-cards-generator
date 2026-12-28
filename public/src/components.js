import { useState } from "../vendor/hooks.mjs";
import { html } from "./html.js";
import { MAX_CARDS, MAX_GRID, MIN_CARDS, MIN_GRID } from "./constants.js";

export const Header = () => html`
  <header>
    <div class="brand">
      <img src="logo.png" alt="" width="40" height="40" />
      <div>
        <h1>Generador de cartones de bingo</h1>
        <p>PDF al instante, sin servidores ni registro</p>
      </div>
    </div>
  </header>
`;

export const Footer = () => html`
  <footer>
    <p>Todo se genera en tu navegador: los cartones nunca viajan a un servidor.</p>
  </footer>
`;

const PRESETS = [3, 4, 5];

export const BingoForm = ({ initialValue, initialGrid, onSubmit, busy }) => {
  const [numberOfCards, setNumberOfCards] = useState(initialValue);
  const value = Number(numberOfCards);
  const isValid = Number.isInteger(value) && value >= MIN_CARDS && value <= MAX_CARDS;
  const [custom, setCustom] = useState(!PRESETS.includes(initialGrid));
  const [gridSize, setGridSize] = useState(initialGrid);
  const grid = Number(gridSize);
  const isGridValid = Number.isInteger(grid) && grid >= MIN_GRID && grid <= MAX_GRID;
  const canSubmit = isValid && isGridValid && !busy;

  const handleGridChoice = (event) => {
    const choice = event.currentTarget.value;
    setCustom(choice === "custom");
    if (choice !== "custom") setGridSize(Number(choice));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (canSubmit) onSubmit(value, grid);
  };

  return html`
    <form class="card" onSubmit=${handleSubmit} novalidate>
      <h2>¿Cuántos cartones necesitas?</h2>
      <p class="hint">
        Entre ${MIN_CARDS} y ${MAX_CARDS}. Se generan al azar, uno por página.
      </p>

      <label for="numberOfCards">Número de cartones</label>
      <input
        id="numberOfCards"
        type="number"
        min=${MIN_CARDS}
        max=${MAX_CARDS}
        step="1"
        value=${numberOfCards}
        aria-invalid=${!isValid}
        onInput=${(event) => setNumberOfCards(event.currentTarget.value)}
      />

      ${!isValid &&
      html`<p class="field-error">
        Escribe un número entero entre ${MIN_CARDS} y ${MAX_CARDS}.
      </p>`}

      <label class="spaced" for="gridChoice">Tamaño del cartón</label>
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
          aria-invalid=${!isGridValid}
          onInput=${(event) => setGridSize(event.currentTarget.value)}
        />`}
      ${!isGridValid &&
      html`<p class="field-error">Escribe un número entero entre ${MIN_GRID} y ${MAX_GRID}.</p>`}

      <button type="submit" class="button" disabled=${!canSubmit}>
        ${busy ? "Generando PDF…" : "Generar cartones"}
      </button>

      ${busy && html`<p class="wait">Generar 100 cartones puede tardar unos segundos.</p>`}
    </form>
  `;
};

export const Result = ({ pdfUrl, count, onReset, onRegenerate }) => html`
  <div class="card result">
    <div class="check" aria-hidden="true">✅</div>
    <h2>${count} ${count === 1 ? "cartón listo" : "cartones listos"}</h2>
    <p class="hint">El archivo se generó en tu navegador. Descárgalo o ábrelo para imprimir.</p>

    <a class="button" href=${pdfUrl} download="cartones-bingo.pdf">Descargar PDF</a>
    <a class="button secondary" href=${pdfUrl} target="_blank" rel="noreferrer">
      Abrir en una pestaña
    </a>

    <div class="actions">
      <button type="button" class="link" onClick=${onRegenerate}>Generar otros ${count}</button>
      <button type="button" class="link muted" onClick=${onReset}>Cambiar cantidad</button>
    </div>
  </div>
`;
