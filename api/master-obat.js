import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const sql = neon(process.env.DATABASE_URL);

  try {
    if (req.method === 'GET') {
      const rows = await sql`
        SELECT nama_obat, zat_aktif, bentuk_sediaan, satuan
        FROM master_obat
        ORDER BY id ASC
      `;
      return res.status(200).json({ items: rows });
    }

    if (req.method === 'PUT') {
      const { items } = req.body || {};
      if (!Array.isArray(items)) {
        return res.status(400).json({ error: 'Format items tidak valid' });
      }

      await sql`DELETE FROM master_obat`;

      for (const item of items) {
        const nama = String(item.nama_obat || '').trim();
        const zat = String(item.zat_aktif || '').trim();
        const bentuk = String(item.bentuk_sediaan || '-').trim();
        const satuan = String(item.satuan || 'Box').trim();
        if (nama && zat) {
          await sql`
            INSERT INTO master_obat (nama_obat, zat_aktif, bentuk_sediaan, satuan)
            VALUES (${nama}, ${zat}, ${bentuk}, ${satuan})
          `;
        }
      }

      return res.status(200).json({ ok: true, count: items.length });
    }

    return res.status(405).json({ error: 'Method tidak didukung' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
