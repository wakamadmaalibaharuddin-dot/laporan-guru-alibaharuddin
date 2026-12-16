export default async function handler(req, res) {
  const projectId = 'ponpes-ali-baharuddin-9bfad';
  const collection = encodeURIComponent('Data Ali Baharuddin');
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${collection}`;

  try {
    let dataUrl = '';

    // 1. Cek logo dari dokumen Beranda terlebih dahulu
    const berandaRes = await fetch(`${baseUrl}/pelaporan_guru_beranda`);
    if (berandaRes.ok) {
      const berandaJson = await berandaRes.json();
      dataUrl = berandaJson?.fields?.logoDataUrl?.stringValue || '';
    }

    // 2. Jika kosong, ambil dari logo Kop Surat
    if (!dataUrl) {
      const kopRes = await fetch(`${baseUrl}/pelaporan_guru_kop_surat`);
      if (kopRes.ok) {
        const kopJson = await kopRes.json();
        dataUrl = kopJson?.fields?.logoDataUrl?.stringValue || '';
      }
    }

    if (dataUrl && dataUrl.startsWith('data:image/')) {
      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (match) {
        const mimeType = match[1];
        const buffer = Buffer.from(match[2], 'base64');
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60, must-revalidate');
        return res.status(200).send(buffer);
      }
    }

    // Fallback SVG jika logo belum pernah diunggah di web app
    const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
      <rect width="512" height="512" rx="96" fill="#064e3b"/>
      <circle cx="256" cy="256" r="190" fill="none" stroke="#fbbf24" stroke-width="12"/>
      <text x="256" y="235" text-anchor="middle" fill="#fbbf24" font-family="sans-serif" font-size="44" font-weight="bold">PONPES</text>
      <text x="256" y="295" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="38" font-weight="bold">ALI BAHARUDDIN</text>
    </svg>`;

    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60');
    return res.status(200).send(fallbackSvg);
  } catch (error) {
    return res.status(500).send('Error loading logo');
  }
}
