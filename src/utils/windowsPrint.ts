// Cetak ESC/POS bytes langsung ke printer Windows yang sudah terinstall

/**
 * Cek apakah aplikasi berjalan di dalam Tauri (bukan browser biasa)
 */
export function isTauriAvailable(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

async function getInvoke() {
  if (!isTauriAvailable()) {
    throw new Error("Fitur cetak hanya tersedia saat aplikasi dijalankan via Tauri (npm run tauri dev), bukan di browser.");
  }
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke;
}

/**
 * Dapatkan daftar nama printer yang terinstall di Windows
 */
export async function listPrinters(): Promise<string[]> {
  try {
    const invoke = await getInvoke();
    return await invoke<string[]>("list_printers");
  } catch {
    return [];
  }
}

/**
 * Dapatkan nama COM port printer (untuk debugging)
 */
export async function getPrinterPort(printerName: string): Promise<string> {
  try {
    const invoke = await getInvoke();
    return await invoke<string>("get_printer_port", { printerName });
  } catch {
    return "Error";
  }
}

/**
 * Kirim raw ESC/POS bytes ke printer Windows berdasarkan nama
 * @param printerName - nama printer persis seperti di Windows (contoh: "POS-58")
 * @param data - byte array ESC/POS
 */
export async function printRaw(printerName: string, data: Uint8Array): Promise<void> {
  const invoke = await getInvoke();
  await invoke("print_raw", {
    printerName,
    data: Array.from(data),
  });
}
