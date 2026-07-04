// Bluetooth printing untuk printer thermal RPP02N
// - Android (Tauri): gunakan native Kotlin plugin via invoke
// - Browser (Chrome/Edge): gunakan Web Bluetooth API

const PRINTER_NAME = "RPP02N";

// ──────────────────────────────────────────────
// Deteksi environment
// ──────────────────────────────────────────────

function isTauriAndroid(): boolean {
  // Cek __TAURI_INTERNALS__ (ada di semua Tauri APK/desktop)
  // Tambahkan cek window.__TAURI__ sebagai fallback Tauri v2
  return typeof window !== "undefined" && ("__TAURI_INTERNALS__" in window || "__TAURI__" in window);
}

export function isBluetoothSupported(): boolean {
  // Selalu tampilkan tombol cetak — native Android atau Web Bluetooth
  if (isTauriAndroid()) return true;
  return typeof navigator !== "undefined" && "bluetooth" in navigator;
}

// ──────────────────────────────────────────────
// NATIVE ANDROID via Tauri plugin
// ──────────────────────────────────────────────

async function printBytesAndroid(data: Uint8Array): Promise<void> {
  const { invoke } = await import("@tauri-apps/api/core");
  try {
    await invoke("plugin:bluetoothPrint|printBytes", {
      deviceName: PRINTER_NAME,
      data: Array.from(data),
    });
  } catch (e: any) {
    // Teruskan error dari Kotlin dengan prefix agar mudah debug
    throw new Error("[Kotlin] " + (e?.message ?? String(e)));
  }
}

export async function getPairedDevices(): Promise<string[]> {
  if (!isTauriAndroid()) return [];
  const { invoke } = await import("@tauri-apps/api/core");
  const result = await invoke<{ devices: string[] }>("plugin:bluetoothPrint|getPairedDevices");
  return result.devices ?? [];
}

export async function openBluetoothSettings(): Promise<void> {
  if (!isTauriAndroid()) return;
  const { invoke } = await import("@tauri-apps/api/core");
  await invoke("plugin:bluetoothPrint|openBluetoothSettings");
}

export function isAndroid(): boolean {
  return isTauriAndroid();
}

// ──────────────────────────────────────────────
// WEB BLUETOOTH (browser Chrome/Edge)
// ──────────────────────────────────────────────

const BLE_SERVICES = ["000018f0-0000-1000-8000-00805f9b34fb", "e7810a71-73ae-499d-8c15-faa9aef0c3f2", "49535343-fe7d-4ae5-8fa9-9fafd205e455", "6e400001-b5a3-f393-e0a9-e50e24dcca9e"];

const BLE_WRITE_CHARS = ["00002af1-0000-1000-8000-00805f9b34fb", "49535343-1e4d-4bd9-ba61-23c647249616", "6e400002-b5a3-f393-e0a9-e50e24dcca9e", "00002af0-0000-1000-8000-00805f9b34fb"];

let cachedDevice: BluetoothDevice | null = null;
let cachedChar: BluetoothRemoteGATTCharacteristic | null = null;

async function connectPrinterWeb(): Promise<BluetoothRemoteGATTCharacteristic> {
  if (cachedDevice?.gatt?.connected && cachedChar) return cachedChar;

  const device = await (navigator as any).bluetooth
    .requestDevice({
      filters: [{ name: PRINTER_NAME }, { namePrefix: "RPP" }, { namePrefix: "POS" }, { namePrefix: "BTP" }, { namePrefix: "MTP" }],
      optionalServices: BLE_SERVICES,
    })
    .catch(() =>
      (navigator as any).bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: BLE_SERVICES,
      }),
    );

  const server = await device.gatt!.connect();
  cachedDevice = device;

  let writeChar: BluetoothRemoteGATTCharacteristic | null = null;

  for (const svcUUID of BLE_SERVICES) {
    try {
      const svc = await server.getPrimaryService(svcUUID);
      for (const chUUID of BLE_WRITE_CHARS) {
        try {
          const ch = await svc.getCharacteristic(chUUID);
          if (ch.properties.write || ch.properties.writeWithoutResponse) {
            writeChar = ch;
            break;
          }
        } catch {
          /* skip */
        }
      }
      if (writeChar) break;
    } catch {
      /* skip */
    }
  }

  if (!writeChar) {
    const services = await server.getPrimaryServices();
    for (const svc of services) {
      const chars = await svc.getCharacteristics();
      for (const ch of chars) {
        if (ch.properties.write || ch.properties.writeWithoutResponse) {
          writeChar = ch;
          break;
        }
      }
      if (writeChar) break;
    }
  }

  if (!writeChar) throw new Error("Karakteristik write tidak ditemukan. Pastikan printer RPP02N aktif.");

  cachedChar = writeChar;
  device.addEventListener("gattserverdisconnected", () => {
    cachedDevice = null;
    cachedChar = null;
  });

  return writeChar;
}

async function printBytesWeb(data: Uint8Array): Promise<void> {
  const char = await connectPrinterWeb();
  const CHUNK = 512;
  for (let i = 0; i < data.length; i += CHUNK) {
    const chunk = data.slice(i, i + CHUNK);
    try {
      await char.writeValueWithoutResponse(chunk);
    } catch {
      await char.writeValue(chunk);
    }
    if (i + CHUNK < data.length) await new Promise(r => setTimeout(r, 50));
  }
}

// ──────────────────────────────────────────────
// PUBLIC API — otomatis pilih metode cetak
// ──────────────────────────────────────────────

export async function printBytes(data: Uint8Array): Promise<void> {
  if (isTauriAndroid()) {
    // Tauri APK (Android atau Desktop) — gunakan native Kotlin plugin
    return printBytesAndroid(data);
  }
  // Browser biasa — gunakan Web Bluetooth (BLE)
  // Di Android WebView tanpa Tauri ini tidak akan berhasil
  throw new Error("[WebBT] Bluetooth printing tidak tersedia. Pastikan menggunakan APK resmi, bukan browser.");
}

export function disconnectPrinter() {
  if (cachedDevice?.gatt?.connected) cachedDevice.gatt.disconnect();
  cachedDevice = null;
  cachedChar = null;
}
