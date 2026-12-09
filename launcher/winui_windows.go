//go:build windows

package main

// v1.44.0: (1) X-a basanda "Bağlansın?" sualı; (2) PDF üçün Windows köməkçiləri.

import (
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"unsafe"
)

var (
	procSetWindowLongPtr = user32.NewProc("SetWindowLongPtrW")
	procCallWindowProc   = user32.NewProc("CallWindowProcW")
	shell32              = syscall.NewLazyDLL("shell32.dll")
	ole32                = syscall.NewLazyDLL("ole32.dll")
	procSHGetKnownFolder = shell32.NewProc("SHGetKnownFolderPath")
	procCoTaskMemFree    = ole32.NewProc("CoTaskMemFree")
)

const (
	gwlpWndProc    = ^uintptr(3) // -4
	wmClose        = 0x0010
	mbYesNo        = 0x04
	mbIconQuestion = 0x20
	mbDefButton2   = 0x100
	idYes          = 6
)

var oldWndProc uintptr

// guardClose pəncərənin X düyməsinə (və Alt+F4-ə) təsdiq sualı qoyur.
// Standart cavab "Xeyr"dir — səhvən Enter basılsa proqram bağlanmır.
// Yeniləmə (yenile.ps1) proqramı məcburi bağlayır (Stop-Process), sual ona mane olmur.
func guardClose(hwnd uintptr) {
	cb := syscall.NewCallback(func(h, msg, wp, lp uintptr) uintptr {
		if msg == wmClose {
			r, _, _ := procMessageBox.Call(h,
				uintptr(unsafe.Pointer(u16("KASSA proqramını bağlamaq istəyirsiniz?"))),
				uintptr(unsafe.Pointer(u16(title))), mbYesNo|mbIconQuestion|mbDefButton2)
			if r != idYes {
				return 0
			}
		}
		r, _, _ := procCallWindowProc.Call(oldWndProc, h, msg, wp, lp)
		return r
	})
	oldWndProc, _, _ = procSetWindowLongPtr.Call(hwnd, gwlpWndProc, cb)
}

// documentsDir istifadəçinin "Sənədlər" qovluğu (OneDrive-a köçürülübsə də düzgün tapılır).
func documentsDir() string {
	// FOLDERID_Documents {FDD39AD0-238F-46AF-ADB4-6C85480369C7}
	id := syscall.GUID{Data1: 0xFDD39AD0, Data2: 0x238F, Data3: 0x46AF, Data4: [8]byte{0xAD, 0xB4, 0x6C, 0x85, 0x48, 0x03, 0x69, 0xC7}}
	var p *uint16
	if r, _, _ := procSHGetKnownFolder.Call(uintptr(unsafe.Pointer(&id)), 0, 0, uintptr(unsafe.Pointer(&p))); r == 0 && p != nil {
		s := syscall.UTF16ToString(unsafe.Slice(p, 1024))
		procCoTaskMemFree.Call(uintptr(unsafe.Pointer(p)))
		if s != "" {
			return s
		}
	}
	h, _ := os.UserHomeDir()
	return filepath.Join(h, "Documents")
}

func hideWindow(cmd *exec.Cmd) {
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000} // CREATE_NO_WINDOW
}

// openFile faylı Windows-un standart proqramı ilə açır (PDF oxuyucu / Edge).
func openFile(p string) error {
	return exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", p).Start()
}
