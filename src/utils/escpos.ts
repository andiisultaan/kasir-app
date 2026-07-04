// ESC/POS command builder untuk thermal printer 58mm (RPP02N)

const ESC = 0x1b;
const GS = 0x1d;
const LF = 0x0a;

export function buildReceipt(data: { namaWarung: string; nomor: string; tanggal: string; items: { nama: string; qty: number; harga: number; subtotal: number }[]; total: number; bayar: number; kembalian: number }): Uint8Array {
  const bytes: number[] = [];

  const push = (...b: number[]) => bytes.push(...b);
  const text = (str: string) => {
    for (let i = 0; i < str.length; i++) bytes.push(str.charCodeAt(i) & 0xff);
  };
  const newline = (n = 1) => {
    for (let i = 0; i < n; i++) push(LF);
  };
  const center = () => push(ESC, 0x61, 0x01);
  const left = () => push(ESC, 0x61, 0x00);
  const boldOn = () => push(ESC, 0x45, 0x01);
  const boldOff = () => push(ESC, 0x45, 0x00);
  const doubleHeight = () => push(GS, 0x21, 0x01);
  const normalSize = () => push(GS, 0x21, 0x00);
  const line = (char = "-", len = 32) => {
    text(char.repeat(len));
    newline();
  };

  const formatRp = (n: number) => "Rp " + n.toLocaleString("id-ID");
  const padLine = (left: string, right: string, width = 32) => {
    const maxLeft = width - right.length - 1;
    const l = left.length > maxLeft ? left.substring(0, maxLeft - 1) + "." : left;
    const spaces = width - l.length - right.length;
    return l + " ".repeat(Math.max(spaces, 1)) + right;
  };

  // Init
  push(ESC, 0x40);

  // Header
  center();
  boldOn();
  doubleHeight();
  text(data.namaWarung);
  newline();
  normalSize();
  boldOff();
  newline();

  // Info transaksi
  left();
  text("No: " + data.nomor);
  newline();
  text(data.tanggal);
  newline();
  line();

  // Items
  data.items.forEach(item => {
    text(item.nama.substring(0, 20));
    newline();
    text(padLine(`  ${item.qty} x ${formatRp(item.harga)}`, formatRp(item.subtotal)));
    newline();
  });

  line();

  // Total
  boldOn();
  text(padLine("TOTAL", formatRp(data.total)));
  newline();
  boldOff();
  text(padLine("Bayar", formatRp(data.bayar)));
  newline();
  text(padLine("Kembali", formatRp(data.kembalian)));
  newline();

  line();

  // Footer
  center();
  text("Terima kasih!");
  newline();
  text("Sampai jumpa lagi :)");
  newline(4);

  // Paper cut
  push(GS, 0x56, 0x42, 0x00);

  return new Uint8Array(bytes);
}
