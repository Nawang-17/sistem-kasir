(function () {
  "use strict";
  window.POSPages = window.POSPages || {};
  window.POSPages.stok = function () {
    var products = window.POSStore.read("products");
    var lowStockLimit = Number(window.POSStore.read("settings").lowStockLimit);
    var logs = window.POSStore.read("stockLogs").slice(0, 8);
    var root = document.getElementById("page-content");
    var totalUnits = products.reduce(function (sum, item) { return sum + (Number(item.stock) || 0); }, 0);
    var lowStockCount = products.filter(function (item) { return Number(item.stock) < lowStockLimit; }).length;
    root.innerHTML = '<div class="stats-grid inventory-summary"><article class="stat-card"><div class="stat-top"><span class="stat-icon icon-purple">◈</span><span class="stat-note">Katalog</span></div><p>Jenis produk</p><strong>' + products.length + '</strong><small class="stat-foot">SKU terdaftar</small></article><article class="stat-card"><div class="stat-top"><span class="stat-icon icon-green">▥</span><span class="stat-note">Keseluruhan</span></div><p>Total stok tersedia</p><strong>' + totalUnits + '</strong><small class="stat-foot">Unit dari seluruh produk</small></article><article class="stat-card"><div class="stat-top"><span class="stat-icon icon-orange">!</span><span class="stat-note">Perlu perhatian</span></div><p>Produk stok menipis</p><strong>' + lowStockCount + '</strong><small class="stat-foot">Di bawah batas stok minimum</small></article></div><section class="panel"><div class="panel-toolbar"><div><h2>Persediaan produk</h2><p class="muted">Sesuaikan jumlah stok masuk atau keluar.</p></div><div class="toolbar-actions"><label class="table-search"><span>⌕</span><input type="search" placeholder="Cari produk..." data-search></label><button class="button button-primary" type="button" data-adjust>＋ Penyesuaian stok</button></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Produk</th><th>SKU</th><th>Kategori</th><th>Stok saat ini</th><th>Status</th></tr></thead><tbody data-body></tbody></table></div></section><section class="panel stock-history"><div class="panel-heading"><div><h2>Aktivitas stok terakhir</h2><p class="muted">Riwayat perubahan stok</p></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Tanggal</th><th>Produk</th><th>Perubahan</th><th>Keterangan</th></tr></thead><tbody>' + (logs.map(function (log) { return '<tr><td>' + window.POSApp.date(log.date) + '</td><td>' + window.POSApp.escapeHtml(log.product) + '</td><td><span class="' + (log.change > 0 ? "positive" : "text-danger") + '">' + (log.change > 0 ? "+" : "") + log.change + '</span></td><td>' + window.POSApp.escapeHtml(log.reason) + '</td></tr>'; }).join("") || '<tr><td colspan="4" class="table-empty">Belum ada aktivitas stok.</td></tr>') + '</tbody></table></div></section><dialog class="form-dialog" data-dialog><form data-form><div class="dialog-heading"><div><p class="eyebrow">INVENTARIS</p><h2>Penyesuaian stok</h2></div><button class="icon-button" type="button" data-dialog-close aria-label="Tutup">×</button></div><label>Produk<select name="product" required>' + products.map(function (item) { return '<option value="' + window.POSApp.escapeHtml(item.id) + '">' + window.POSApp.escapeHtml(item.name) + ' (stok ' + item.stock + ')</option>'; }).join("") + '</select></label><label>Jenis penyesuaian<select name="type"><option value="in">Stok masuk</option><option value="out">Stok keluar</option></select></label><label>Jumlah unit<input name="quantity" type="number" min="1" step="1" required></label><label>Catatan<input name="reason" required placeholder="Contoh: Pembelian dari supplier"></label><p class="form-error" data-error></p><div class="dialog-actions"><button class="button button-quiet" type="button" data-dialog-close>Batal</button><button class="button button-primary" type="submit">Simpan perubahan</button></div></form></dialog>';
    var body = root.querySelector("[data-body]");
    function draw(filter) {
      var shown = products.filter(function (item) { return (item.name + " " + item.sku).toLowerCase().indexOf(filter) >= 0; });
      body.innerHTML = shown.map(function (item) { var low = Number(item.stock) < lowStockLimit; return '<tr><td><strong>' + window.POSApp.escapeHtml(item.name) + '</strong></td><td>' + window.POSApp.escapeHtml(item.sku) + '</td><td>' + window.POSApp.escapeHtml(item.category) + '</td><td><strong>' + item.stock + ' unit</strong></td><td><span class="status-pill ' + (low ? "status-warning" : "status-success") + '">' + (low ? "Perlu restok" : "Aman") + '</span></td></tr>'; }).join("");
    }
    root.querySelector("[data-search]").addEventListener("input", function (event) { draw(event.target.value.trim().toLowerCase()); });
    root.querySelector("[data-adjust]").addEventListener("click", function () { root.querySelector("[data-dialog]").showModal(); });
    root.querySelectorAll("[data-dialog-close]").forEach(function (button) {
      button.addEventListener("click", function () { root.querySelector("[data-dialog]").close(); });
    });
    root.querySelector("[data-form]").addEventListener("submit", function (event) {
      event.preventDefault();
      var form = event.currentTarget;
      var product = products.find(function (item) { return item.id === form.elements.product.value; });
      var quantity = Number(form.elements.quantity.value);
      var delta = form.elements.type.value === "in" ? quantity : -quantity;
      if (Number(product.stock) + delta < 0) { root.querySelector("[data-error]").textContent = "Stok keluar melebihi stok yang tersedia."; return; }
      products = products.map(function (item) { return item.id === product.id ? Object.assign({}, item, { stock: Number(item.stock) + delta }) : item; });
      window.POSStore.write("products", products);
      window.POSStore.write("stockLogs", [{ id: window.POSStore.id("STK"), date: new Date().toISOString(), product: product.name, change: delta, reason: String(form.elements.reason.value).trim() }].concat(window.POSStore.read("stockLogs")));
      root.querySelector("[data-dialog]").close();
      window.POSApp.toast("Stok berhasil diperbarui.");
      window.POSPages.stok();
    });
    draw("");
  };
}());
