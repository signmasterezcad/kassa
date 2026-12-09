package main

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestSafePdfName(t *testing.T) {
	for in, want := range map[string]string{
		"Satis-tarixcesi-2026-12-09": "Satis-tarixcesi-2026-12-09.pdf",
		`a/b\c:d*e?"<>|`:             "a-b-c-d-e-.pdf",
		"   ":                        "KASSA.pdf",
		"..":                         "KASSA.pdf",
	} {
		if got := safePdfName(in); got != want {
			t.Errorf("safePdfName(%q)=%q, want %q", in, got, want)
		}
	}
}

func TestUniquePath(t *testing.T) {
	d := t.TempDir()
	os.WriteFile(filepath.Join(d, "a.pdf"), []byte("x"), 0o644)
	os.WriteFile(filepath.Join(d, "a (2).pdf"), []byte("x"), 0o644)
	if got := uniquePath(d, "a.pdf"); filepath.Base(got) != "a (3).pdf" {
		t.Fatal(got)
	}
}

// Real brauzerlə: KASSA_PDF_BROWSER=/path/chrome go test -run TestBuildPdf
func TestBuildPdf(t *testing.T) {
	br := os.Getenv("KASSA_PDF_BROWSER")
	if br == "" {
		t.Skip("KASSA_PDF_BROWSER yoxdur")
	}
	d := t.TempDir()
	html := `<!doctype html><meta charset="utf-8"><body><h1>Satış tarixçəsi — Şöbə: Hövsan, Ə ə Ğ ğ ₼</h1></body>`
	out, err := buildPdf(html, "Satis/tarixcesi", filepath.Join(d, "KASSA-PDF"), filepath.Join(d, "prof"), br, []string{"--no-sandbox"})
	if err != nil {
		t.Fatal(err)
	}
	b, _ := os.ReadFile(out)
	if !strings.HasPrefix(string(b), "%PDF") || filepath.Base(out) != "Satis-tarixcesi.pdf" {
		t.Fatalf("pis PDF: %s %d", out, len(b))
	}
	out2, err := buildPdf(html, "Satis/tarixcesi", filepath.Join(d, "KASSA-PDF"), filepath.Join(d, "prof"), br, []string{"--no-sandbox"})
	if err != nil || filepath.Base(out2) != "Satis-tarixcesi (2).pdf" {
		t.Fatal(out2, err)
	}
	if _, err := buildPdf(html, "x", d, filepath.Join(d, "prof"), "", nil); err == nil {
		t.Fatal("brauzersiz xəta gözlənirdi")
	}
}
