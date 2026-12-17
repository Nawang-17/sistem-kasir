(function () {
  "use strict";
  window.POSPages = window.POSPages || {};
  window.POSPages.pengaturan = function () {
    var settings = window.POSStore.read("settings");
    var root = document.getElementById("page-content");
    root.innerHTML = '<section class="panel settings-panel"><div class="panel-heading"><div><h2>Informasi toko</h2><p class="muted">Informasi ini digunakan pada aplikasi kasir Anda.</p></div></div><form class="settings-form" data-settings-form><label>Nama toko<input name="storeName" required value="' + window.POSApp.escapeHtml(settings.storeName) + '"></label><label>Nomor telepon<input name="phone" value="' + window.POSApp.escapeHtml(settings.phone) + '"></label><label class="full-field">Alamat toko<textarea name="address" rows="3">' + window.POSApp.escapeHtml(settings.address) + '</textarea></label><label>Batas stok menipis<input name="lowStockLimit" type="number" min="0" step="1" value="' + Number(settings.lowStockLimit || 0) + '"><small class="field-help">Produk dengan jumlah di bawah batas ini akan ditandai.</small></label><div class="settings-save"><button class="button button-primary" type="submit">Simpan pengaturan</button></div></form></section><section class="panel storage-panel"><div class="panel-heading"><div><h2>Data demo</h2><p class="muted">Data aplikasi tersimpan di browser pada perangkat ini.</p></div></div><div class="storage-warning"><span>ⓘ</span><p>Ini adalah prototipe front-end. Data tidak tersinkron ke perangkat lain dan belum dilindungi server.</p></div><button class="button button-danger" type="button" data-reset>Reset data demo</button></section>';
    root.querySelector("[data-settings-form]").addEventListener("submit", function (event) {
      event.preventDefault();
      var form = event.currentTarget;
      settings.storeName = String(form.elements.storeName.value).trim();
      settings.phone = String(form.elements.phone.value).trim();
      settings.address = String(form.elements.address.value).trim();
      settings.lowStockLimit = Number(form.elements.lowStockLimit.value);
      window.POSStore.write("settings", settings);
      window.POSApp.toast("Pengaturan toko berhasil disimpan.");
    });
    root.querySelector("[data-reset]").addEventListener("click", function () {
      if (!window.confirm("Semua transaksi dan perubahan data akan dihapus. Lanjutkan?")) return;
      window.POSStore.reset();
      window.POSApp.toast("Data demo telah direset.");
      window.setTimeout(function () { location.reload(); }, 500);
    });
  };
}());
