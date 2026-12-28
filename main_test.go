package main

import (
	"encoding/base64"
	"os"
	"path/filepath"
	"testing"
)

func TestWritePDF(t *testing.T) {
	path := filepath.Join(t.TempDir(), "cartones.pdf")
	if err := writePDF(path, base64.StdEncoding.EncodeToString([]byte("%PDF-1.7 prueba"))); err != nil {
		t.Fatal(err)
	}
	got, err := os.ReadFile(path)
	if err != nil || string(got) != "%PDF-1.7 prueba" {
		t.Fatalf("contenido inesperado: %q (%v)", got, err)
	}
}

func TestWritePDFRechazaLoQueNoEsPDF(t *testing.T) {
	path := filepath.Join(t.TempDir(), "otro.pdf")
	for _, data := range []string{"no es base64", base64.StdEncoding.EncodeToString([]byte("hola"))} {
		if err := writePDF(path, data); err == nil {
			t.Fatalf("debía rechazar %q", data)
		}
	}
	if _, err := os.Stat(path); !os.IsNotExist(err) {
		t.Fatal("no debía crear el archivo")
	}
}
