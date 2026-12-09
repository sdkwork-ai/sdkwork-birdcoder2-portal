import QRCode from 'qrcode';

export interface QrSvgData {
  size: number;
  quietZone: number;
  viewBoxSize: number;
  pathData: string;
  darkModuleCount: number;
}

export function buildQrSvgData(payload: string, quietZone = 2): QrSvgData {
  const qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const commands: string[] = [];
  let darkModuleCount = 0;

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (qr.modules.get(row, col)) {
        commands.push(`M${col + quietZone} ${row + quietZone}h1v1h-1z`);
        darkModuleCount += 1;
      }
    }
  }

  return {
    size,
    quietZone,
    viewBoxSize: size + quietZone * 2,
    pathData: commands.join(''),
    darkModuleCount,
  };
}
