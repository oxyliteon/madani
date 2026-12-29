// Lampiran Graha Madani. Dipakai index.html dan admin.html
(() => {
  const admin = typeof KUNCI !== 'undefined';
  const TIPE = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  const POLA = /\[file:([\w\-\/.]+)\|([^\]|]*)\]/g;
  const siapa = () => admin ? { kunci: KUNCI, tujuan: aktif } : { token: uid };
  async function panggil(isi) {
    const r = await fetch(URL_SB + '/functions/v1/madani-file', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...siapa(), ...isi })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || r.status);
    return d;
  }

  const pilih = Object.assign(document.createElement('input'), { type: 'file', multiple: true, accept: TIPE.join(), hidden: true });
  const klip = Object.assign(document.createElement('button'), { type: 'button', textContent: '📎', title: 'Lampirkan file' });
  $('isi').before(klip, pilih);
  klip.onclick = () => pilih.click();
  pilih.onchange = () => {
    if (pilih.files.length > 5) { alert('Maksimal 5 file.'); pilih.value = ''; }
    klip.textContent = pilih.files.length ? '📎' + pilih.files.length : '📎';
  };

  // Foto dikecilkan dulu supaya hemat kuota
  async function kecilkan(f) {
    if (!f.type.startsWith('image/') || f.size < 800000) return f;
    const g = await createImageBitmap(f);
    const s = Math.min(1, 1600 / Math.max(g.width, g.height));
    const c = Object.assign(document.createElement('canvas'), { width: g.width * s, height: g.height * s });
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(g, 0, 0, c.width, c.height);
    const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.8));
    return new File([b], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  }

  const kirimAsli = $('tombol').onclick;
  $('tombol').onclick = async () => {
    if (!pilih.files.length) return kirimAsli();
    if (admin && !aktif) return alert('Pilih percakapan dulu.');
    $('tombol').disabled = klip.disabled = true;
    try {
      const tanda = [];
      for (const asli of pilih.files) {
        const f = await kecilkan(asli);
        if (!TIPE.includes(f.type) || f.size > 5 * 1024 * 1024) throw new Error(f.name + ': jenis tidak didukung atau di atas 5 MB');
        $('status').textContent = 'Mengunggah ' + f.name + '…';
        const { url, path } = await panggil({ aksi: 'unggah', tipe: f.type });
        const r = await fetch(url, { method: 'PUT', headers: { 'Content-Type': f.type }, body: f });
        if (!r.ok) throw new Error('unggahan gagal (' + r.status + ')');
        tanda.push(`[file:${path}|${f.name.replace(/[\[\]|]/g, '').slice(-40)}]`);
      }
      $('isi').value = [$('isi').value.trim(), ...tanda].filter(Boolean).join('\n');
      $('status').textContent = '';
      pilih.value = ''; klip.textContent = '📎';
      $('tombol').disabled = false;
      await kirimAsli();
    } catch (e) { $('status').textContent = 'Lampiran gagal: ' + e.message; }
    $('tombol').disabled = klip.disabled = false;
  };

  // Ubah penanda file di gelembung menjadi tombol buka
  function hias() {
    $('chat').querySelectorAll('blockquote').forEach(q => {
      if (q.textContent.includes('[file:')) q.textContent = '📎 Lampiran';
    });
    $('chat').querySelectorAll('p').forEach(p => {
      const t = p.textContent;
      if (!t.includes('[file:')) return;
      const daftar = [...t.matchAll(POLA)];
      if (!daftar.length) return;
      p.textContent = t.replace(POLA, '').trim();
      for (const [, path, nama] of daftar) {
        const b = Object.assign(document.createElement('button'), { type: 'button', textContent: '📄 ' + nama });
        b.style.cssText = 'display:block;margin-top:4px;max-width:100%';
        b.onclick = async e => {
          e.stopPropagation();
          const w = window.open('', '_blank');
          try { const { url } = await panggil({ aksi: 'buka', path }); if (w) w.location = url; else location.href = url; }
          catch (err) { w?.close(); alert('Gagal membuka: ' + err.message); }
        };
        p.after(b);
      }
    });
  }
  new MutationObserver(hias).observe($('chat'), { childList: true });

  // Setelah admin menghapus chat, filenya ikut dibuang
  if (admin) {
    const hapusAsli = $('hapus').onclick;
    $('hapus').onclick = async () => { await hapusAsli(); try { await panggil({ aksi: 'bersihkan' }); } catch (e) { alert('File belum terhapus: ' + e.message); } };
  }
})();
