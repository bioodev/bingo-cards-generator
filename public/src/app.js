import { render } from "preact";
import { useEffect, useState } from "../vendor/hooks.mjs";
import { html } from "./html.js";
import { Header, Footer, BingoForm, Result } from "./components.js";
import { handleExternalLink, isDesktop, openInBrowser } from "./desktop.js";
import { DEFAULT_GRID, normalizeCardCount, pdfFileName } from "./constants.js";

const App = () => {
  const [busy, setBusy] = useState(false);
  const [center, setCenter] = useState("estrella");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [count, setCount] = useState(10);
  const [gridSize, setGridSize] = useState(DEFAULT_GRID);

  // Libera el PDF anterior al reemplazarlo o descartarlo
  useEffect(() => () => pdfUrl && URL.revokeObjectURL(pdfUrl), [pdfUrl]);

  const generate = async (numberOfCards, size, centerId) => {
    const total = normalizeCardCount(numberOfCards);
    setBusy(true);
    setError(null);
    setPdfUrl(null);
    setCount(total);
    setGridSize(size);
    setCenter(centerId);

    try {
      // pdf-lib pesa harto: se carga sólo al generar
      const { generateBingoPdf } = await import("./pdf.js");
      const bytes = await generateBingoPdf({ numberOfCards: total, gridSize: size, center: centerId });
      setFileName(pdfFileName());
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
            fileName=${fileName}
            onReset=${() => setPdfUrl(null)}
            onRegenerate=${() => generate(count, gridSize, center)}
          />`
        : html`<${BingoForm} initialValue=${count} initialGrid=${gridSize} initialCenter=${center} onSubmit=${generate} busy=${busy} />
            ${error && html`<p class="alert" role="alert">${error}</p>`}`}
    </main>
    <${Footer} />
  `;
};

if (isDesktop()) {
  document.addEventListener("click", (event) => handleExternalLink(event, openInBrowser));
}

render(html`<${App} />`, document.getElementById("root"));
