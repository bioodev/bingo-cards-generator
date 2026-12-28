import { render } from "preact";
import { useEffect, useState } from "../vendor/hooks.mjs";
import { html } from "./html.js";
import { Header, Footer, BingoForm, Result } from "./components.js";
import { DEFAULT_GRID, normalizeCardCount } from "./constants.js";

const App = () => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [count, setCount] = useState(10);
  const [gridSize, setGridSize] = useState(DEFAULT_GRID);

  // Libera el PDF anterior al reemplazarlo o descartarlo
  useEffect(() => () => pdfUrl && URL.revokeObjectURL(pdfUrl), [pdfUrl]);

  const generate = async (numberOfCards, size) => {
    const total = normalizeCardCount(numberOfCards);
    setBusy(true);
    setError(null);
    setPdfUrl(null);
    setCount(total);
    setGridSize(size);

    try {
      // pdf-lib pesa harto: se carga sólo al generar
      const { generateBingoPdf } = await import("./pdf.js");
      const bytes = await generateBingoPdf({ numberOfCards: total, gridSize: size });
      setPdfUrl(URL.createObjectURL(new Blob([bytes], { type: "application/pdf" })));
    } catch (err) {
      console.error(err);
      setError("No se pudo generar el PDF. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  return html`
    <${Header} />
    <main>
      ${pdfUrl
        ? html`<${Result}
            pdfUrl=${pdfUrl}
            count=${count}
            onReset=${() => setPdfUrl(null)}
            onRegenerate=${() => generate(count, gridSize)}
          />`
        : html`<${BingoForm} initialValue=${count} initialGrid=${gridSize} onSubmit=${generate} busy=${busy} />
            ${error && html`<p class="alert" role="alert">${error}</p>`}`}
    </main>
    <${Footer} />
  `;
};

render(html`<${App} />`, document.getElementById("root"));
