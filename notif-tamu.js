// Tombol notifikasi untuk pengunjung
(() => {
  // Jangan jalan di domain admin, supaya sw.js admin tidak tertimpa
  if (location.hostname.startsWith('admadani') || !('serviceWorker' in navigator) || !('PushManager' in window)) return;
  const swUrl = new URL('sw-tamu.js', document.baseURI).pathname;
  const siap = navigator.serviceWorker.register(swUrl);
  const tombol = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Beri tahu saya kalau dibalas', hidden: true });
  tombol.style.cssText = 'margin:4px 12px;border:1px solid #1f4d3a;border-radius:20px;background:none;color:#1f4d3a;padding:8px;font:inherit';
  $('status').after(tombol);

  async function daftar() {
    if (!uid) throw new Error('Token pengunjung belum siap.');
    await siap;
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: 'BCHsmyJU9hwaeXWCIXwzAnirCJSiRRbpmHV6LImMC87zl00ZrXNp4vFL9ql-fexdbCXs9LjI2jaNRlkwLhTotcU'
    });
    const { error } = await rpc('madani_tamu_langganan', { token: uid, sub: sub.toJSON() });
    if (error) throw new Error(error.message);
  }

  tombol.onclick = async () => {
    try {
      if (await Notification.requestPermission() !== 'granted') return alert('Izin notifikasi ditolak.');
      await daftar();
      tombol.hidden = true;
      $('status').textContent = 'Notifikasi aktif.';
    } catch (e) {
      $('status').textContent = 'Gagal aktifkan notif: ' + e.message;
      alert('Gagal: ' + e.message);
    }
  };

  // Muncul setelah pengunjung punya pesan
  let selesai = false;
  async function cek() {
    if (selesai || !$('chat').children.length) return;
    if (Notification.permission === 'granted') {
      selesai = true;
      try {
        await daftar();
        tombol.hidden = true;
      } catch (e) {
        selesai = false;
        tombol.hidden = false;
        $('status').textContent = 'Notif belum tersimpan: ' + e.message;
      }
    } else {
      tombol.hidden = Notification.permission === 'denied';
    }
  }
  new MutationObserver(cek).observe($('chat'), { childList: true });
  cek();
})();
