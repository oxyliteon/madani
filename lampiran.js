// Lampiran Graha Madani (Thin UI + Lightbox Blob URL). Dipakai index.html dan admin.html
(() => {
  const admin = typeof KUNCI !== 'undefined';
  const TIPE = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  const POLA = /\[file:([\w\-\/.]+)\|([^\]|]*)\]/g;
  const siapa = () => admin ? { kunci: KUNCI, tujuan: aktif } : { token: uid };
  const cache = new Map();

  const SVG_KLIP = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>';
  const SVG_IMG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';
  const SVG_PDF = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
  const SVG_UNDUH = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
  const SVG_TUTUP = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  const gaya = document.createElement('style');
  gaya.textContent = `
    .kirim .lmp-klip{position:relative;width:44px;height:44px;min-width:44px;padding:0;border:0;border-radius:50%;background:var(--accent,#1f4d3a);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:opacity .15s,transform .12s}
    .kirim .lmp-klip:active{transform:scale(.94)}
    .kirim .lmp-klip:disabled{opacity:.42;cursor:default}
    .lmp-jml{position:absolute;top:-3px;right:-3px;min-width:17px;height:17px;padding:0 4px;border-radius:999px;background:rgba(255,255,255,.94);color:#1f4d3a;font-size:.66rem;font-weight:500;line-height:1;display:inline-flex;align-items:center;justify-content:center;border:1px solid rgba(31,77,58,.28);box-shadow:0 1px 4px rgba(0,0,0,.1);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
    :root[data-tema="gelap"] .lmp-jml{background:rgba(20,13,16,.92);color:#7fd1ab;border-color:rgba(127,209,171,.38)}
    .lmp-list{display:flex;flex-direction:column;gap:5px;margin-top:5px}
    p[hidden]+.lmp-list{margin-top:0}
    .gelembung .lmp-chip{display:flex;align-items:center;gap:7px;width:100%;max-width:100%;padding:6px 10px;border-radius:10px;border:1px solid rgba(31,77,58,.18);background:rgba(31,77,58,.05);color:inherit;font:inherit;font-size:.82rem;font-weight:400;cursor:pointer;text-align:left;transition:background .15s,opacity .15s}
    .gelembung .lmp-chip:hover{background:rgba(31,77,58,.1)}
    .gelembung .lmp-chip:disabled{opacity:.55;cursor:wait}
    .gelembung .lmp-chip svg{flex-shrink:0;opacity:.8}
    .gelembung.saya .lmp-chip{border-color:rgba(31,77,58,.18);background:rgba(255,255,255,.5);color:inherit}
    main.admin .gelembung.saya .lmp-chip{border-color:rgba(255,255,255,.24);background:rgba(255,255,255,.1);color:#fff}
    :root[data-tema="gelap"] .gelembung:not(.saya) .lmp-chip{border-color:rgba(255,255,255,.12);background:rgba(255,255,255,.05)}
    .lmp-chip-nama{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
    .lmp-modal{position:fixed;inset:0;z-index:9999;background:rgba(10,16,13,.88);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);display:flex;flex-direction:column;color:#f4f7f5;font-family:Figtree,system-ui,sans-serif}
    .lmp-modal[hidden]{display:none!important}
    .lmp-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:rgba(0,0,0,.32);border-bottom:1px solid rgba(255,255,255,.1)}
    .lmp-judul{font-size:.88rem;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
    .lmp-aksi{display:flex;align-items:center;gap:8px;flex-shrink:0}
    .lmp-btn{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.1);color:#fff;font:inherit;font-size:.8rem;font-weight:500;cursor:pointer;text-decoration:none}
    .lmp-btn:hover{background:rgba(255,255,255,.2)}
    .lmp-btn-ikon{width:34px;padding:0;justify-content:center}
    .lmp-body{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}
    .lmp-img{max-width:100%;max-height:100%;object-fit:contain;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.45)}
    .lmp-pdf-frame{width:min(900px,100%);height:100%;border:0;border-radius:12px;background:#fff}
    .lmp-pdf-kartu{width:min(360px,100%);background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:24px 20px;text-align:center;display:grid;gap:12px}
    .lmp-pdf-kartu svg{width:40px;height:40px;margin:auto;color:#7fd1ab}
    .lmp-pdf-meta{font-size:.8rem;opacity:.75}
    .lmp-pdf-aksi{display:grid;gap:8px;margin-top:4px}
    .lmp-btn-utama{background:#2e7356;border-color:#2e7356;justify-content:center;height:40px}
    .lmp-btn-sekunder{justify-content:center;height:40px}
  `;
  document.head.append(gaya);

  async function panggil(isi) {
    const r = await fetch(URL_SB + '/functions/v1/madani-file', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...siapa(), ...isi })
    });
    const teks = await r.text();
    let d = {};
    if (teks) { try { d = JSON.parse(teks); } catch { d = { error: 'respons tidak valid' }; } }
    if (!r.ok) throw new Error(d.error || 'kode ' + r.status);
    return d;
  }

  async function kirimPesan(teksGabung) {
    if (admin) {
      const { error } = await sb.rpc('madani_admin_kirim', {
        kunci: KUNCI, tujuan: aktif, teks: teksGabung, kutipan: kutip
      });
      if (error) throw new Error(error.message);
    } else {
      const { error } = await rpc('madani_kirim_tamu', {
        token: uid, teks: teksGabung, kutipan: kutip
      });
      if (error) throw new Error(error.message);
    }
    $('isi').value = '';
    setKutip();
    muat();
  }

  // Modal Pratinjau Lightbox (hanya memakai blob: URL lokal)
  const modal = document.createElement('div');
  modal.className = 'lmp-modal';
  modal.hidden = true;
  modal.innerHTML = `
    <div class="lmp-head">
      <div class="lmp-judul"></div>
      <div class="lmp-aksi">
        <a class="lmp-btn lmp-unduh" download>${SVG_UNDUH}<span>Unduh</span></a>
        <button type="button" class="lmp-btn lmp-btn-ikon lmp-tutup" aria-label="Tutup">${SVG_TUTUP}</button>
      </div>
    </div>
    <div class="lmp-body"></div>
  `;
  document.body.append(modal);

  const mJudul = modal.querySelector('.lmp-judul');
  const mUnduh = modal.querySelector('.lmp-unduh');
  const mBody = modal.querySelector('.lmp-body');
  const tutupModal = () => { modal.hidden = true; mBody.replaceChildren(); };
  modal.querySelector('.lmp-tutup').onclick = tutupModal;
  mBody.onclick = e => { if (e.target === mBody) tutupModal(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) tutupModal(); });

  function formatUkuran(bytes) {
    if (!bytes) return '';
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  async function ambilBlob(path) {
    if (cache.has(path)) return cache.get(path);
    const { url } = await panggil({ aksi: 'buka', path });
    const r = await fetch(url);
    if (!r.ok) throw new Error('file tidak dapat dimuat (' + r.status + ')');
    const blob = await r.blob();
    const item = { url: URL.createObjectURL(blob), tipe: blob.type || '', ukuran: blob.size };
    cache.set(path, item);
    return item;
  }

  function tampilkanModal(item, nama) {
    const namaBersih = nama || 'lampiran';
    const adalahPdf = item.tipe === 'application/pdf' || /\.pdf$/i.test(namaBersih);
    const adalahHp = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    mJudul.textContent = namaBersih;
    mUnduh.href = item.url;
    mUnduh.download = namaBersih;
    mBody.replaceChildren();

    if (adalahPdf) {
      if (adalahHp) {
        const kartu = document.createElement('div');
        kartu.className = 'lmp-pdf-kartu';
        kartu.innerHTML = SVG_PDF;
        const t = document.createElement('div');
        t.style.fontWeight = '500';
        t.style.wordBreak = 'break-word';
        t.textContent = namaBersih;
        const meta = document.createElement('div');
        meta.className = 'lmp-pdf-meta';
        meta.textContent = 'Dokumen PDF' + (item.ukuran ? ' · ' + formatUkuran(item.ukuran) : '');
        const aksi = document.createElement('div');
        aksi.className = 'lmp-pdf-aksi';

        const btnUnduh = document.createElement('a');
        btnUnduh.className = 'lmp-btn lmp-btn-utama';
        btnUnduh.href = item.url;
        btnUnduh.download = namaBersih;
        btnUnduh.innerHTML = SVG_UNDUH + '<span>Unduh PDF</span>';

        const btnBuka = document.createElement('a');
        btnBuka.className = 'lmp-btn lmp-btn-sekunder';
        btnBuka.href = item.url;
        btnBuka.target = '_blank';
        btnBuka.rel = 'noopener';
        btnBuka.textContent = 'Buka di Tab Baru';

        aksi.append(btnUnduh, btnBuka);
        kartu.append(t, meta, aksi);
        mBody.append(kartu);
      } else {
        const frame = document.createElement('iframe');
        frame.className = 'lmp-pdf-frame';
        frame.src = item.url;
        frame.title = namaBersih;
        mBody.append(frame);
      }
    } else {
      const img = document.createElement('img');
      img.className = 'lmp-img';
      img.src = item.url;
      img.alt = namaBersih;
      mBody.append(img);
    }
    modal.hidden = false;
  }

  // Tombol pilih lampiran + badge jumlah thin
  const pilih = Object.assign(document.createElement('input'), { type: 'file', multiple: true, accept: TIPE.join(), hidden: true });
  const klip = Object.assign(document.createElement('button'), { type: 'button', className: 'lmp-klip', title: 'Lampirkan file', ariaLabel: 'Lampirkan file' });
  const badge = document.createElement('span');
  badge.className = 'lmp-jml';
  badge.hidden = true;
  klip.innerHTML = SVG_KLIP;
  klip.append(badge);

  $('isi').before(klip, pilih);
  klip.onclick = () => pilih.click();
  pilih.onchange = () => {
    if (pilih.files.length > 5) { alert('Maksimal 5 file.'); pilih.value = ''; }
    badge.textContent = String(pilih.files.length);
    badge.hidden = !pilih.files.length;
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
      const berkas = [...pilih.files];
      const tanda = [];
      for (let i = 0; i < berkas.length; i++) {
        const f = await kecilkan(berkas[i]);
        if (!TIPE.includes(f.type) || f.size > 5 * 1024 * 1024) throw new Error(f.name + ': jenis tidak didukung atau di atas 5 MB');
        $('status').textContent = berkas.length > 1
          ? `Mengunggah ${i + 1}/${berkas.length}…`
          : 'Mengunggah ' + f.name + '…';
        const { url, path } = await panggil({ aksi: 'unggah', tipe: f.type });
        const r = await fetch(url, { method: 'PUT', headers: { 'Content-Type': f.type }, body: f });
        if (!r.ok) throw new Error('unggahan gagal (' + r.status + ')');
        tanda.push(`[file:${path}|${f.name.replace(/[\[\]|]/g, '').slice(-40)}]`);
      }
      const teksGabung = [$('isi').value.trim(), ...tanda].filter(Boolean).join('\n');
      await kirimPesan(teksGabung);
      $('status').textContent = '';
      pilih.value = '';
      badge.hidden = true;
    } catch (e) {
      const pesan = String(e.message || 'gagal').replace(/https?:\/\/\S+/g, 'server');
      $('status').textContent = 'Lampiran gagal: ' + pesan;
    }
    $('tombol').disabled = klip.disabled = false;
  };

  // Ubah penanda file di gelembung menjadi tombol buka lightbox sesuai urutan asli
  function hias() {
    $('chat').querySelectorAll('blockquote').forEach(q => {
      if (q.textContent.includes('[file:')) {
        const sisa = q.textContent.replace(/\[file:[^\]]*\]?/g, '').trim();
        q.textContent = sisa ? sisa + ' · Lampiran' : 'Lampiran';
      }
    });
    $('chat').querySelectorAll('p').forEach(p => {
      if (p.dataset.lmp) return;
      const t = p.textContent;
      if (!t.includes('[file:')) return;
      const daftar = [...t.matchAll(POLA)];
      if (!daftar.length) return;
      p.dataset.lmp = '1';
      const sisa = t.replace(POLA, '').trim();
      p.textContent = sisa;
      if (!sisa) p.hidden = true;

      const wadah = document.createElement('div');
      wadah.className = 'lmp-list';

      for (const [, path, nama] of daftar) {
        const adalahPdf = /\.pdf$/i.test(nama) || /\.pdf$/i.test(path);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lmp-chip';
        b.innerHTML = adalahPdf ? SVG_PDF : SVG_IMG;
        const lbl = document.createElement('span');
        lbl.className = 'lmp-chip-nama';
        lbl.textContent = nama || 'Lampiran';
        b.append(lbl);

        b.onclick = async e => {
          e.stopPropagation();
          const teksAsli = lbl.textContent;
          b.disabled = true;
          lbl.textContent = 'Memuat…';
          try {
            const item = await ambilBlob(path);
            tampilkanModal(item, nama);
          } catch (err) {
            const pesan = String(err.message || 'gagal').replace(/https?:\/\/\S+/g, 'server');
            alert('Gagal membuka: ' + pesan);
          } finally {
            lbl.textContent = teksAsli;
            b.disabled = false;
          }
        };
        wadah.append(b);
      }
      p.after(wadah);
    });
  }

  // Rapikan pratinjau daftar percakapan admin agar tidak menampilkan kode [file:...]
  function rapikanDaftar() {
    const daftar = $('daftar');
    if (!daftar) return;
    daftar.querySelectorAll('.item-preview').forEach(el => {
      const t = el.textContent;
      if (!t.includes('[file:')) return;
      const prefiks = t.startsWith('Anda: ') ? 'Anda: ' : '';
      const inti = prefiks ? t.slice(6) : t;
      const jml = [...inti.matchAll(POLA)].length;
      const sisa = inti.replace(/\[file:[^\]]*\]?/g, '').trim();
      const label = jml > 1 ? jml + ' lampiran' : 'Lampiran';
      el.textContent = prefiks + (sisa ? sisa + ' · ' + label : label);
    });
  }

  new MutationObserver(hias).observe($('chat'), { childList: true });
  hias();

  if (admin && $('daftar')) {
    new MutationObserver(rapikanDaftar).observe($('daftar'), { childList: true });
    rapikanDaftar();
  }

  addEventListener('pagehide', () => {
    cache.forEach(item => URL.revokeObjectURL(item.url));
    cache.clear();
  });

  // Setelah admin menghapus chat, filenya ikut dibuang
  if (admin) {
    const hapusAsli = $('hapus').onclick;
    $('hapus').onclick = async () => {
      await hapusAsli();
      try { await panggil({ aksi: 'bersihkan' }); } catch (e) { alert('File belum terhapus: ' + e.message); }
    };
  }
})();
