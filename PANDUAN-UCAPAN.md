# Mengaktifkan Ucapan yang Tampil di Semua Browser

Ucapan sekarang disimpan di Google Sheets, sehingga tampil di semua perangkat/browser.

1. Buka https://sheets.new, beri nama bebas (mis. "Ucapan Rizal & Resa").
2. Menu **Extensions > Apps Script**. Hapus isinya, tempel seluruh isi `apps-script.gs`, lalu **Save**.
3. Klik **Deploy > New deployment** > ikon roda gigi > **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Klik **Deploy**, izinkan akses (Advanced > Go to project), lalu **salin URL Web app** (berakhiran `/exec`).
4. Buka `script.js`, cari `var GUEST_API='';` dan isi dengan URL tadi:
   `var GUEST_API='https://script.google.com/macros/s/XXXX/exec';`
5. Upload ulang file ke hosting Anda.

Catatan: jika Anda mengubah `apps-script.gs` kemudian, pilih **Deploy > Manage deployments > Edit > New version** agar perubahan berlaku (URL tetap sama).
Semua RSVP juga bisa dilihat dan diunduh langsung dari Google Sheet.
