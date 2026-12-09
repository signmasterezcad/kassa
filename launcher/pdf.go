package main

// 📄 PDF (v1.44.0): çap pəncərəsi açmadan PDF faylı hazırlamaq.
// Kompüterdəki Microsoft Edge (və ya Chrome) "headless" rejimdə — ekranda görünmədən —
// hazır HTML-i PDF-ə çevirir. Fayl Sənədlər\KASSA-PDF qovluğuna yazılır.

import (
	"context"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"time"
)

// pdfBrowserCandidates PDF hazırlaya bilən brauzerlərin mümkün yerləri (birinci tapılan işlənir).
func pdfBrowserCandidates() []string {
	var c []string
	if p := os.Getenv("KASSA_PDF_BROWSER"); p != "" { // sınaq üçün
		c = append(c, p)
	}
	if runtime.GOOS == "windows" {
		for _, env := range []string{"ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"} {
			if b := os.Getenv(env); b != "" {
				c = append(c, filepath.Join(b, "Microsoft", "Edge", "Application", "msedge.exe"),
					filepath.Join(b, "Google", "Chrome", "Application", "chrome.exe"))
			}
		}
	}
	return c
}

func findPdfBrowser() string {
	for _, p := range pdfBrowserCandidates() {
		if st, err := os.Stat(p); err == nil && !st.IsDir() {
			return p
		}
	}
	return ""
}

var badName = regexp.MustCompile(`[\\/:*?"<>|\x00-\x1f]+`)

// safePdfName fayl adını Windows üçün təhlükəsiz edir (".pdf" əlavə olunur).
func safePdfName(n string) string {
	n = strings.TrimSpace(badName.ReplaceAllString(n, "-"))
	n = strings.Trim(n, ". ")
	if n == "" {
		n = "KASSA"
	}
	if len([]rune(n)) > 80 {
		n = string([]rune(n)[:80])
	}
	return n + ".pdf"
}

// uniquePath eyni adlı fayl varsa sonuna (2), (3)… əlavə edir.
func uniquePath(dir, name string) string {
	p := filepath.Join(dir, name)
	ext := filepath.Ext(name)
	base := strings.TrimSuffix(name, ext)
	for i := 2; fileExistsPdf(p) && i < 1000; i++ {
		p = filepath.Join(dir, fmt.Sprintf("%s (%d)%s", base, i, ext))
	}
	return p
}

func fileExistsPdf(p string) bool { _, err := os.Stat(p); return err == nil }

// buildPdf html-i PDF faylına çevirir və faylın yolunu qaytarır.
// profileDir — brauzerin ayrıca profili (açıq Edge pəncərələrinə qarışmasın deyə).
func buildPdf(html, name, outDir, profileDir, browser string, extraArgs []string) (string, error) {
	if browser == "" {
		return "", errors.New("Microsoft Edge tapılmadı")
	}
	if err := os.MkdirAll(outDir, 0o755); err != nil {
		return "", err
	}
	tmp, err := os.CreateTemp("", "kassa-pdf-*.html")
	if err != nil {
		return "", err
	}
	tmpName := tmp.Name()
	defer os.Remove(tmpName)
	if _, err := tmp.WriteString(html); err != nil {
		tmp.Close()
		return "", err
	}
	tmp.Close()

	out := uniquePath(outDir, safePdfName(name))
	part := out + ".tmp"
	os.Remove(part)
	args := append([]string{
		"--headless", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
		"--disable-extensions", "--allow-file-access-from-files", "--no-pdf-header-footer", "--print-to-pdf-no-header",
		"--user-data-dir=" + profileDir,
		"--print-to-pdf=" + part,
	}, extraArgs...)
	args = append(args, "file:///"+strings.TrimPrefix(filepath.ToSlash(tmpName), "/"))
	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, browser, args...)
	hideWindow(cmd)
	runErr := cmd.Run()
	st, err := os.Stat(part)
	if err != nil || st.Size() < 100 {
		os.Remove(part)
		if ctx.Err() != nil {
			return "", errors.New("PDF hazırlanması çox uzun çəkdi")
		}
		if runErr != nil {
			return "", fmt.Errorf("PDF hazırlanmadı: %v", runErr)
		}
		return "", errors.New("PDF hazırlanmadı")
	}
	if err := os.Rename(part, out); err != nil {
		os.Remove(part)
		return "", err
	}
	return out, nil
}
