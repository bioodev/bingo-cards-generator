// Puente con la app de escritorio (Wails). En la web no se usa.
export const isDesktop = (location = globalThis.location) =>
  location.protocol === "wails:" || location.hostname === "wails.localhost";

const toBase64 = async (url) => {
  const blob = await (await fetch(url)).blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
};

/** Abre "Guardar como". Devuelve false si la persona canceló. */
export const savePdf = async (url, fileName) => {
  // Este módulo lo sirve Wails; no existe en public/
  const { Call } = await import("/wails/runtime.js");
  return Call.ByName("main.PDFService.Save", await toBase64(url), fileName);
};

/** La ventana no debe navegar fuera de la app: los enlaces web van al navegador. */
export const handleExternalLink = (event, open) => {
  const link = event.target.closest("a[href]");
  if (!link || !link.href.startsWith("https://")) return;
  event.preventDefault();
  open(link.href);
};

export const openInBrowser = async (url) => {
  const { Browser } = await import("/wails/runtime.js");
  await Browser.OpenURL(url);
};
