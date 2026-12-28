// App de escritorio: abre una ventana con la misma web de public/.
package main

import (
	"bytes"
	"embed"
	"encoding/base64"
	"errors"
	"io/fs"
	"log"
	"os"
	"path/filepath"

	"github.com/wailsapp/wails/v3/pkg/application"
)

//go:embed all:public
var assets embed.FS

// PDFService guarda el PDF: la vista web del escritorio no maneja descargas.
type PDFService struct{}

// Save pregunta dónde guardar y escribe el archivo. Devuelve false si se canceló.
func (s *PDFService) Save(data, fileName string) (bool, error) {
	// Sin carpeta inicial, el diálogo usa la de arranque, que puede no ser escribible
	home, err := os.UserHomeDir()
	if err != nil {
		return false, err
	}
	path, err := application.Get().Dialog.SaveFile().
		SetDirectory(home).
		SetFilename(filepath.Base(fileName)).
		AddFilter("PDF", "*.pdf").
		PromptForSingleSelection()
	if err != nil {
		log.Printf("falló el diálogo para guardar: %v", err)
		return false, err
	}
	if path == "" {
		return false, nil
	}
	if err := writePDF(path, data); err != nil {
		log.Printf("no se pudo guardar el PDF en %q: %v", path, err)
		return false, err
	}
	return true, nil
}

func writePDF(path, data string) error {
	content, err := base64.StdEncoding.DecodeString(data)
	if err != nil {
		return err
	}
	if !bytes.HasPrefix(content, []byte("%PDF-")) {
		return errors.New("el contenido no es un PDF")
	}
	return os.WriteFile(path, content, 0o644)
}

func main() {
	public, err := fs.Sub(assets, "public")
	if err != nil {
		log.Fatal(err)
	}

	app := application.New(application.Options{
		Name:        "Cartones de bingo",
		Description: "Generador de cartones de bingo en PDF",
		Services:    []application.Service{application.NewService(&PDFService{})},
		Assets:      application.AssetOptions{Handler: application.AssetFileServerFS(public)},
		Mac:         application.MacOptions{ApplicationShouldTerminateAfterLastWindowClosed: true},
	})
	app.Window.NewWithOptions(application.WebviewWindowOptions{
		Title:     "Cartones de bingo",
		Width:     900,
		Height:    900,
		MinWidth:  360,
		MinHeight: 600,
		URL:       "/",
	})

	if err := app.Run(); err != nil {
		log.Fatal(err)
	}
}
