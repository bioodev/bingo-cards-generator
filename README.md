# 🎱 Generador de cartones de bingo

![Preact](https://img.shields.io/badge/Preact-11.3.0-blue) ![JavaScript](https://img.shields.io/badge/JavaScript-ES%20modules-blue) ![pdf-lib](https://img.shields.io/badge/pdf--lib-1.17.1-blue) ![Netlify](https://img.shields.io/badge/Netlify-est%C3%A1tico-blue) ![Licencia](https://img.shields.io/badge/licencia-MIT-green)

> Cartones de bingo de 75 bolas listos para imprimir, para colegios, clubes, fiestas y beneficios.

**Demo:** https://bingo-bioodev.netlify.app

![El formulario y un cartón generado](docs/captura.png)

## ✨ Qué incluye

- **De 1 a 100 cartones** en un PDF A4, uno por página, con fecha y hora en el nombre.
- **Tamaño a elección:** 3x3, 4x4, 5x5 (por defecto) o personalizado hasta 8x8.
- **Dibujo en el centro:** 17 opciones, en los tamaños impares.
- **Privacidad:** el PDF se genera en tu navegador; no hay servidor ni registro.
- **Sin build:** se sirve la carpeta `public/` tal cual.

## 🔄 Cómo funciona

![Arquitectura: el formulario alimenta el sorteo de números y la elección del dibujo central; pdf-lib arma con ambos un PDF A4 con un cartón por página, todo en el navegador](docs/arquitectura.png)

Las 75 bolas se reparten en tantas columnas como tenga el cartón y se sortean los números de cada una. El diagrama se genera con [Trama](https://github.com/bioodev/trama) desde [docs/arquitectura.trama](docs/arquitectura.trama).

---

## ⚙️ Requisitos

Para usarlo basta un navegador actualizado. Para desarrollar:

| | Qué | Para qué |
|---|---|---|
| 🐍 | Python 3 | Servidor local |
| 🟢 | Node.js 20 o superior | Pruebas |

No hay dependencias que instalar: las librerías van en `public/vendor/`.

## 🚀 Uso

```bash
npm run dev    # http://localhost:5173
npm test       # pruebas del PDF con node --test
```

Los módulos ES no cargan al abrir `index.html` como archivo: hace falta el servidor local.

## 🖥️ Escritorio

La misma carpeta `public/` se empaqueta como aplicación con [Wails](https://wails.io) 3.2.0.
El único cambio es que el PDF se guarda con el diálogo nativo. Está probada en Linux; el ejecutable
de Windows se compila desde Linux y aún no se ha probado en Windows. No va firmado y usa
WebView2, que Windows 10 y 11 suelen traer instalado. Para macOS todavía no hay versión.

Requiere Go 1.26 o superior, la herramienta `wails3` y las librerías de desarrollo:

```bash
sudo apt install libgtk-3-dev libwebkit2gtk-4.1-dev
go install github.com/wailsapp/wails/v3/cmd/wails3@v3.2.0
```

```bash
wails3 task run       # compila y abre la app
wails3 task package   # genera bin/bingo-cartones.deb
wails3 task build:windows   # genera bin/bingo-cartones.exe
wails3 task test      # pruebas de la web y de Go
```

Se usa el modo GTK3 de Wails (etiqueta `gtk3`), que Wails considera heredado.

## 🚧 Pendientes

- **macOS:** existen el flujo manual `.github/workflows/macos.yml` y `build/darwin/`, pero aún no hay una compilación terminada.
- **Windows:** el `.exe` compila, pero no se ha probado en Windows.
- **Linux:** falta probar el `.deb` en un escritorio real.

## 📦 Despliegue

`public/` funciona en cualquier hosting estático. `netlify.toml` la declara y define
las cabeceras de seguridad. Si cambias el `importmap` de `index.html`, hay que
actualizar su hash en la `Content-Security-Policy`.

## 💡 Decisiones

- **Sin build:** Preact con `htm` evita compilar JSX, y un `importmap` resuelve las librerías.
- **Librerías copiadas, no desde un CDN:** la app no depende de terceros para funcionar.
- **`pdf-lib` bajo demanda:** es lo más pesado y solo se carga al generar.
- **Siempre 75 bolas:** el mismo bombo sirve para todos los tamaños.

## ⚠️ Limitaciones

- Solo bingo de 75 bolas y cartones cuadrados. Con 9x9 no alcanzan los números.
- Los tamaños pares no tienen casilla central, así que no llevan dibujo.
- No se comprueba que dos cartones sean distintos, aunque es muy improbable que se repitan.

## 🗂️ Estructura

```text
public/
├── index.html       ← importmap y punto de entrada
├── styles.css       ← estilos propios
├── logo.png         ← estrella del centro (opción por defecto)
├── openmoji/        ← dibujos para el centro
├── src/
│   ├── app.js       ← estado: formulario o resultado
│   ├── components.js← cabecera, pie, formulario y resultado
│   ├── about.js     ← modal "Acerca de"
│   ├── pdf.js       ← sorteo y dibujo de los cartones
│   ├── constants.js ← límites y lista de dibujos
│   ├── desktop.js   ← guardado del PDF en la app de escritorio
│   ├── icons.js     ← iconos de la interfaz
│   └── html.js      ← htm conectado a Preact
└── vendor/          ← librerías con versión fija y sus licencias
tests/               ← pruebas del PDF
main.go              ← app de escritorio (Wails)
build/               ← iconos y configuración para .deb y .exe
Taskfile.yml         ← comandos de escritorio
```

---

## 📚 Referencias

| Recurso | Uso | Licencia |
|---|---|---|
| [Preact](https://preactjs.com/) 11.3.0 | Interfaz | [MIT](public/vendor/LICENSE-preact.txt) |
| [htm](https://github.com/developit/htm) 3.1.1 | Plantillas | [Apache 2.0](public/vendor/LICENSE-htm.txt) |
| [pdf-lib](https://pdf-lib.js.org/) 1.17.1 | PDF | [MIT](public/vendor/LICENSE-pdf-lib.txt) |
| [Phosphor](https://phosphoricons.com) 2.1.1 | Iconos | [MIT](public/vendor/LICENSE-phosphor.txt) |
| [OpenMoji](https://openmoji.org) 17.0.0 | Dibujos | [CC BY-SA 4.0](public/openmoji/LICENSE.txt) |

El código es de bioodev, reescrito con ayuda de Claude Code, con licencia [MIT](LICENSE).
Los dibujos de `public/openmoji/` no son MIT: conservan su licencia, y los PDF que
los usan llevan el crédito al pie.
