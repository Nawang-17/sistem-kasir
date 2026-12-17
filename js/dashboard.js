(function () {
  "use strict";
  window.POSPages = window.POSPages || {};
  window.POSPages.dashboard = function () {
    var transactions = window.POSStore.read("transactions");
    var returns = window.POSStore.read("returns");
    var products = window.POSStore.read("products");
    var lowStockLimit = Number(window.POSStore.read("settings").lowStockLimit);
    var memberCount = window.POSStore.read("customers").filter(function (item) { return item.name !== "Pelanggan Umum"; }).length;
    var today = new Date().toDateString();
    var todays = transactions.filter(function (item) { return new Date(item.date).toDateString() === today; });
    var revenue = todays.reduce(function (sum, item) { return sum + Number(item.total || 0); }, 0) - returns.filter(function (item) { return new Date(item.date).toDateString() === today; }).reduce(function (sum, item) { return sum + Number(item.total || 0); }, 0);
    var lowStock = products.filter(function (item) { return Number(item.stock) < lowStockLimit; });
    var recent = transactions.slice(0, 5);
    var week = [];
    for (var i = 6; i >= 0; i--) {
      var day = new Date();
      day.setDate(day.getDate() - i);
      var dayTotal = transactions.filter(function (item) { return new Date(item.date).toDateString() === day.toDateString(); }).reduce(function (sum, item) { return sum + Number(item.total || 0); }, 0) - returns.filter(function (item) { return new Date(item.date).toDateString() === day.toDateString(); }).reduce(function (sum, item) { return sum + Number(item.total || 0); }, 0);
      week.push({ label: new Intl.DateTimeFormat("id-ID", { weekday: "short" }).format(day), amount: dayTotal });
    }
    var max = Math.max.apply(null, week.map(function (item) { return item.amount; }).concat([1]));
    var root = document.getElementById("page-content");
    root.innerHTML = '<div class="stats-grid"><article class="stat-card"><div class="stat-top"><span class="stat-icon icon-purple">↗</span><span class="stat-note">Hari ini</span></div><p>Total penjualan</p><strong>' + window.POSApp.money(revenue) + '</strong><small class="stat-foot"><span class="positive">●</span> ' + todays.length + ' transaksi selesai</small></article>' +
      '<article class="stat-card"><div class="stat-top"><span class="stat-icon icon-blue">▤</span><span class="stat-note">Hari ini</span></div><p>Jumlah transaksi</p><strong>' + todays.length + '</strong><small class="stat-foot">Rata-rata ' + window.POSApp.money(todays.length ? revenue / todays.length : 0) + ' / transaksi</small></article>' +
      '<article class="stat-card"><div class="stat-top"><span class="stat-icon icon-orange">◈</span><span class="stat-note">Katalog</span></div><p>Total produk</p><strong>' + products.length + '</strong><small class="stat-foot">' + lowStock.length + ' produk perlu restok</small></article>' +
      '<article class="stat-card"><div class="stat-top"><span class="stat-icon icon-green">♙</span><span class="stat-note">Terdaftar</span></div><p>Member</p><strong>' + memberCount + '</strong><small class="stat-foot">Di luar pelanggan umum</small></article></div>' +
      '<div class="dashboard-grid"><section class="panel sales-panel"><div class="panel-heading"><div><h2>Ringkasan penjualan</h2><p class="muted">Performa 7 hari terakhir</p></div><span class="chart-legend"><i></i> Penjualan</span></div><div class="sales-chart">' + week.map(function (item) { return '<div class="chart-column"><span class="chart-value">' + (item.amount ? window.POSApp.money(item.amount) : "") + '</span><div class="chart-track"><i style="height:' + Math.max(item.amount ? 8 : 3, item.amount / max * 100) + '%"></i></div><small>' + item.label + "</small></div>"; }).join("") + '</div></section>' +
      '<section class="panel low-stock-panel"><div class="panel-heading"><div><h2>Stok menipis</h2><p class="muted">Perlu perhatian</p></div><a class="text-button" href="pages/stok.html">Lihat semua →</a></div><div class="compact-list">' + (lowStock.slice(0, 4).map(function (item) { return '<div class="compact-row"><span class="product-avatar">' + window.POSApp.escapeHtml(item.name.slice(0, 1)) + '</span><span class="compact-name"><strong>' + window.POSApp.escapeHtml(item.name) + '</strong><small>' + window.POSApp.escapeHtml(item.sku) + '</small></span><span class="stock-pill stock-low">' + item.stock + ' unit</span></div>'; }).join("") || '<div class="empty-inline">Semua stok dalam kondisi aman.</div>') + '</div></section></div>' +
      '<section class="panel recent-panel"><div class="panel-heading"><div><h2>Transaksi terbaru</h2><p class="muted">Aktivitas penjualan terkini</p></div><a class="text-button" href="pages/transaksi.html">Semua transaksi →</a></div>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>Transaksi</th><th>Pelanggan</th><th>Tanggal</th><th>Total</th><th>Status</th></tr></thead><tbody>' + (recent.map(function (item) { return '<tr><td><strong>' + window.POSApp.escapeHtml(item.id) + '</strong></td><td>' + window.POSApp.escapeHtml(item.customer) + '</td><td>' + window.POSApp.date(item.date) + '</td><td>' + window.POSApp.money(item.total) + '</td><td><span class="status-pill status-success">Lunas</span></td></tr>'; }).join("") || '<tr><td colspan="5" class="table-empty">Belum ada transaksi. Mulai dari halaman <a href="pages/kasir.html">Kasir</a>.</td></tr>') + '</tbody></table></div></section>';
  };
}());
