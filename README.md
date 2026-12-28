# Generador de cartones de bingo

Genera cartones de bingo de 75 bolas en PDF, **enteramente en el navegador**.
Sin servidor, sin registro y sin paso de build.

**Demo:** https://bingo-bioodev.netlify.app

![La aplicación y un cartón generado](docs/captura.png)

## Uso

1. Elige la cantidad de cartones (1 a 100).
2. Elige el tamaño: 3x3, 4x4, 5x5 (por defecto) o personalizado hasta 8x8.
3. Elige el dibujo del centro (solo en tamaños impares).
4. Descarga el PDF (A4, un cartón por página) e imprímelo.

## Tecnología

| Pieza | Versión | Para qué |
|---|---|---|
| [Preact](https://preactjs.com/) | 11.3.0 | Interfaz |
| [htm](https://github.com/developit/htm) | 3.1.1 | Plantillas sin compilar JSX |
| [pdf-lib](https://pdf-lib.js.org/) | 1.17.1 | Generar el PDF |

Iconos: [Phosphor](https://phosphoricons.com) 2.1.1. Dibujos: [OpenMoji](https://openmoji.org) 17.0.0.

Las tres librerías van copiadas en `public/vendor/` con sus licencias: no hay CDN ni
`npm install`. Los estilos son CSS propio.

## Desarrollo

Los módulos ES no cargan desde `file://`, así que hace falta un servidor local:

```bash
npm run dev    # python3 -m http.server en http://localhost:5173
npm test       # pruebas con node --test (Node 20 o superior)
```

## Publicar

La carpeta `public/` se sirve tal cual en cualquier hosting estático.
`netlify.toml` ya la declara y define las cabeceras de seguridad. Si cambias el
`importmap` de `index.html`, hay que actualizar su hash en la
`Content-Security-Policy`.

## Estructura

```
public/
  index.html       importmap y punto de entrada
  styles.css
  logo.png         va en el centro del cartón; si falta, dice FREE
  src/
    app.js         estado (formulario ↔ resultado)
    components.js  cabecera, pie, formulario y resultado
    pdf.js         números y dibujo de los cartones
    constants.js   límites de cantidad
  vendor/          librerías con versión fija
tests/             pruebas del PDF
```

## Límites

- Solo bingo de 75 bolas y cartones cuadrados. Con 9x9 no alcanzan los números.
- El logo va al centro solo en tamaños impares; en los pares no hay casilla central.
- Los cartones son aleatorios: no se comprueba que no se repitan, aunque es muy improbable.
- La estrella se cambia reemplazando `public/logo.png` (PNG, idealmente cuadrado).

## Autoría y licencia

Proyecto de bioodev, reescrito con ayuda de Claude Code. Licencia [MIT](LICENSE).

Los dibujos de `public/openmoji/` son de [OpenMoji](https://openmoji.org), con
licencia [CC BY-SA 4.0](public/openmoji/LICENSE.txt), no MIT. Los PDF que los usan
incluyen el crédito al pie.
