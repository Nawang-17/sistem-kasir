(function () {
  "use strict";
  window.POSPages = window.POSPages || {};
  window.POSPages.laporan = function () {
    var transactions = window.POSStore.read("transactions");
    var returns = window.POSStore.read("returns");
    var products = window.POSStore.read("products");
    var root = document.getElementById("page-content");
    root.innerHTML = '<section class="panel report-filter-panel"><div class="report-filter-copy"><h2>Periode laporan</h2><p class="muted">Pilih tanggal manual atau gunakan pintasan periode.</p></div><div class="report-date-controls"><label class="date-control">Dari<input type="date" aria-label="Tanggal mulai laporan" data-date-from></label><label class="date-control">Sampai<input type="date" aria-label="Tanggal akhir laporan" data-date-to></label><button class="button button-secondary date-preset" type="button" data-period="this-month">Bulan ini</button><button class="button button-secondary date-preset" type="button" data-period="last-month">Bulan lalu</button><button class="button button-secondary date-reset" type="button" data-reset-dates>Hari ini</button></div><p class="date-filter-error" data-range-error role="alert"></p></section><div class="stats-grid report-stats" data-report-stats></div><section class="panel"><div class="panel-heading"><div><h2>Produk terlaris</h2><p class="muted" data-period-label></p></div><button class="button button-secondary" type="button" data-export>Unduh CSV</button></div><div class="table-wrap"><table class="data-table"><thead><tr><th>#</th><th>Nama produk</th><th>Unit terjual</th><th>Stok saat ini</th></tr></thead><tbody data-product-body></tbody></table></div></section>';
    var today = window.POSApp.dateKey(new Date());
    root.querySelector("[data-date-from]").value = today;
    root.querySelector("[data-date-to]").value = today;

    function draw() {
      var from = root.querySelector("[data-date-from]").value;
      var to = root.querySelector("[data-date-to]").value;
      var invalidRange = Boolean(from && to && from > to);
      root.querySelector("[data-range-error]").textContent = invalidRange ? "Tanggal mulai tidak boleh setelah tanggal akhir." : "";
      var periodTransactions = invalidRange ? [] : transactions.filter(function (item) { return window.POSApp.isWithinDateRange(item.date, from, to); });
      var periodReturns = invalidRange ? [] : returns.filter(function (item) { return window.POSApp.isWithinDateRange(item.date, from, to); });
      var grossRevenue = periodTransactions.reduce(function (sum, item) { return sum + Number(item.total || 0); }, 0);
      var refundTotal = periodReturns.reduce(function (sum, item) { return sum + Number(item.total || 0); }, 0);
      var netRevenue = grossRevenue - refundTotal;
      var soldCount = periodTransactions.reduce(function (sum, transaction) {
        return sum + transaction.items.reduce(function (subtotal, item) { return subtotal + Number(item.quantity || 0); }, 0);
      }, 0);
      var salesByProduct = {};
      periodTransactions.forEach(function (transaction) {
        transaction.items.forEach(function (item) { salesByProduct[item.name] = (salesByProduct[item.name] || 0) + Number(item.quantity || 0); });
      });
      var popular = Object.keys(salesByProduct).sort(function (a, b) { return salesByProduct[b] - salesByProduct[a]; }).slice(0, 5);
      var periodText = from || to ? (from || "Awal") + " s.d. " + (to || "Akhir") : "Semua tanggal";
      root.querySelector("[data-period-label]").textContent = "Periode: " + periodText + (invalidRange ? " · rentang tanggal tidak valid" : "");
      root.querySelector("[data-report-stats]").innerHTML = '<article class="stat-card"><div class="stat-top"><span class="stat-icon icon-purple">↗</span><span class="stat-note">' + periodText + '</span></div><p>Pendapatan bersih</p><strong>' + window.POSApp.money(netRevenue) + '</strong><small class="stat-foot">Penjualan dikurangi refund</small></article><article class="stat-card"><div class="stat-top"><span class="stat-icon icon-blue">▤</span><span class="stat-note">Periode dipilih</span></div><p>Total transaksi</p><strong>' + periodTransactions.length + '</strong><small class="stat-foot">Transaksi pada rentang tanggal</small></article><article class="stat-card"><div class="stat-top"><span class="stat-icon icon-orange">◈</span><span class="stat-note">Periode dipilih</span></div><p>Produk terjual</p><strong>' + soldCount + '</strong><small class="stat-foot">Unit dari transaksi pada periode</small></article><article class="stat-card"><div class="stat-top"><span class="stat-icon icon-green">↩</span><span class="stat-note">Periode dipilih</span></div><p>Total refund</p><strong>' + window.POSApp.money(refundTotal) + '</strong><small class="stat-foot">' + periodReturns.length + ' retur tercatat</small></article>';
      root.querySelector("[data-product-body]").innerHTML = popular.map(function (name, index) {
        var product = products.find(function (item) { return item.name === name; });
        return '<tr><td>' + (index + 1) + '</td><td><strong>' + window.POSApp.escapeHtml(name) + '</strong></td><td>' + salesByProduct[name] + ' unit</td><td>' + (product ? product.stock + " unit" : "—") + '</td></tr>';
      }).join("") || '<tr><td colspan="4" class="table-empty">' + (invalidRange ? "Periksa kembali rentang tanggal yang dipilih." : "Belum ada data penjualan pada periode ini.") + "</td></tr>";
      root.querySelector("[data-export]").disabled = invalidRange || !popular.length;
      return { from: from, to: to, period: periodText, grossRevenue: grossRevenue, refundTotal: refundTotal, netRevenue: netRevenue, transactionCount: periodTransactions.length, soldCount: soldCount, popular: popular, salesByProduct: salesByProduct, invalidRange: invalidRange };
    }

    root.querySelector("[data-date-from]").addEventListener("change", draw);
    root.querySelector("[data-date-to]").addEventListener("change", draw);
    root.querySelectorAll("[data-period]").forEach(function (button) {
      button.addEventListener("click", function () {
        var current = new Date();
        var offset = button.getAttribute("data-period") === "last-month" ? -1 : 0;
        var start = new Date(current.getFullYear(), current.getMonth() + offset, 1);
        var end = new Date(current.getFullYear(), current.getMonth() + offset + 1, 0);
        root.querySelector("[data-date-from]").value = window.POSApp.dateKey(start);
        root.querySelector("[data-date-to]").value = window.POSApp.dateKey(end);
        draw();
      });
    });
    root.querySelector("[data-reset-dates]").addEventListener("click", function () {
      root.querySelector("[data-date-from]").value = today;
      root.querySelector("[data-date-to]").value = today;
      draw();
    });
    root.querySelector("[data-export]").addEventListener("click", function () {
      var report = draw();
      if (report.invalidRange) return;
      var lines = [
        ["Laporan penjualan", report.period],
        ["Pendapatan kotor", report.grossRevenue],
        ["Nilai refund", report.refundTotal],
        ["Pendapatan bersih", report.netRevenue],
        ["Jumlah transaksi", report.transactionCount],
        ["Unit terjual", report.soldCount],
        [],
        ["Peringkat", "Nama produk", "Unit terjual"]
      ];
      report.popular.forEach(function (name, index) { lines.push([index + 1, name, report.salesByProduct[name]]); });
      var csv = lines.map(function (line) { return line.map(function (cell) { return '"' + String(cell == null ? "" : cell).replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n");
      var link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
      link.download = "laporan-" + (report.from || "semua") + "-" + (report.to || "tanggal") + ".csv";
      link.click();
      URL.revokeObjectURL(link.href);
    });
    draw();
  };
}());
