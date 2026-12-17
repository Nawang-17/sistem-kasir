(function () {
  "use strict";
  window.POSPages = window.POSPages || {};
  window.POSPages.transaksi = function () { window.POSApp.renderTransactions("transactions"); };
  window.POSPages["detail-transaksi"] = function () {
    var id = new URLSearchParams(location.search).get("id");
    var root = document.getElementById("page-content");
    var transaction = window.POSStore.read("transactions").find(function (item) { return item.id === id; });
    if (!transaction) {
      root.innerHTML = '<section class="panel empty-detail"><span>▤</span><h2>Transaksi tidak ditemukan</h2><p class="muted">Periksa kembali nomor transaksi yang dipilih.</p><a class="button button-primary" href="transaksi.html">Kembali ke transaksi</a></section>';
      return;
    }

    function returnedQuantity(sale, saleItem) {
      return (sale.returns || []).reduce(function (total, entry) {
        return total + (entry.items || []).reduce(function (subtotal, item) {
          return subtotal + (item.productId === saleItem.id ? Number(item.quantity) : 0);
        }, 0);
      }, 0);
    }
    function returnedTotal(sale) {
      return (sale.returns || []).reduce(function (total, entry) { return total + Number(entry.total || 0); }, 0);
    }
    function canReturn(sale) {
      return sale.items.some(function (item) { return Number(item.quantity) > returnedQuantity(sale, item); });
    }
    function render() {
      var returns = transaction.returns || [];
      var refundTotal = returnedTotal(transaction);
      var fullyReturned = transaction.items.every(function (item) { return returnedQuantity(transaction, item) >= Number(item.quantity); });
      var saleStatus = fullyReturned && returns.length ? "Diretur" : returns.length ? "Retur sebagian" : "Lunas";
      var statusClass = saleStatus === "Lunas" ? "status-success" : "status-warning";
      var pointsSummary = Number(transaction.pointsEarned) > 0 ? '<div><span>Poin member diperoleh</span><strong>' + Number(transaction.pointsEarned) + ' poin</strong></div>' + (Number(transaction.pointsReversed) > 0 ? '<div><span>Poin dikurangi karena retur</span><strong>−' + Number(transaction.pointsReversed) + ' poin</strong></div>' : "") : "";
      var itemRows = transaction.items.map(function (item, index) {
        var returned = returnedQuantity(transaction, item);
        var remaining = Number(item.quantity) - returned;
        return "<tr><td><strong>" + window.POSApp.escapeHtml(item.name) + "</strong></td><td>" + window.POSApp.money(item.price) + "</td><td>" + item.quantity + "</td><td>" + returned + "</td><td>" + window.POSApp.money(item.price * item.quantity) + "</td></tr>";
      }).join("");
      var returnHistory = returns.length ? '<section class="return-history"><div class="panel-heading"><div><h2>Riwayat retur</h2><p class="muted">Barang yang diretur dikembalikan ke stok.</p></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>No. retur</th><th>Tanggal</th><th>Barang</th><th>Alasan</th><th>Refund</th></tr></thead><tbody>' + returns.map(function (entry) {
        return "<tr><td><strong>" + window.POSApp.escapeHtml(entry.id) + "</strong></td><td>" + window.POSApp.date(entry.date) + "</td><td>" + entry.items.map(function (item) { return window.POSApp.escapeHtml(item.name) + " × " + item.quantity; }).join("<br>") + "</td><td>" + window.POSApp.escapeHtml(entry.reason) + "</td><td>" + window.POSApp.money(entry.total) + "</td></tr>";
      }).join("") + "</tbody></table></div></section>" : "";
      root.innerHTML = '<section class="panel detail-panel"><div class="detail-title"><div><p class="eyebrow">INFORMASI TRANSAKSI</p><h2>' + window.POSApp.escapeHtml(transaction.id) + '</h2><p class="muted">' + window.POSApp.date(transaction.date) + '</p></div><span class="status-pill ' + statusClass + '">' + saleStatus + '</span></div><div class="detail-meta"><div><small>Pelanggan</small><strong>' + window.POSApp.escapeHtml(transaction.customer) + '</strong></div><div><small>Metode pembayaran awal</small><strong>' + window.POSApp.escapeHtml(transaction.method) + '</strong></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Produk</th><th>Harga</th><th>Jumlah</th><th>Diretur</th><th class="align-right">Subtotal</th></tr></thead><tbody>' + itemRows + '</tbody></table></div><div class="receipt-totals"><div><span>Total transaksi</span><strong>' + window.POSApp.money(transaction.total) + '</strong></div><div><span>Total refund</span><strong>' + window.POSApp.money(refundTotal) + '</strong></div><div><span>Nilai bersih</span><strong>' + window.POSApp.money(Number(transaction.total) - refundTotal) + '</strong></div><div><span>Dibayar</span><strong>' + window.POSApp.money(transaction.paid) + '</strong></div><div><span>Kembalian</span><strong>' + window.POSApp.money(transaction.change) + '</strong></div>' + pointsSummary + '</div>' + returnHistory + '<div class="detail-actions"><a class="button button-quiet" href="transaksi.html">← Kembali</a>' + (canReturn(transaction) ? '<button class="button button-secondary" type="button" data-open-return>Proses retur</button>' : "") + '<button class="button button-primary" type="button" data-print> Cetak struk</button></div></section>' +
        '<dialog class="form-dialog return-dialog" data-return-dialog><form data-return-form><div class="dialog-heading"><div><p class="eyebrow">RETUR BARANG</p><h2>Proses retur</h2></div><button class="icon-button" type="button" data-close-return aria-label="Tutup">×</button></div><p class="muted return-hint">Pilih jumlah item yang dikembalikan. Nilai refund mengikuti harga pada transaksi awal.</p><div class="return-lines">' + transaction.items.map(function (item, index) {
          var remaining = Number(item.quantity) - returnedQuantity(transaction, item);
          return '<label class="return-line"><span><strong>' + window.POSApp.escapeHtml(item.name) + '</strong><small>' + window.POSApp.money(item.price) + ' · Maks. retur ' + remaining + '</small></span><input aria-label="Jumlah retur ' + window.POSApp.escapeHtml(item.name) + '" name="quantity-' + index + '" type="number" min="0" max="' + remaining + '" step="1" value="0" ' + (remaining ? "" : "disabled") + '></label>';
        }).join("") + '</div><div class="return-refund">Estimasi refund <strong data-refund-total>' + window.POSApp.money(0) + '</strong></div><label>Alasan retur<input name="reason" required maxlength="160" placeholder="Contoh: Barang rusak"></label><p class="form-error" data-return-error role="alert"></p><div class="dialog-actions"><button class="button button-quiet" type="button" data-close-return>Batal</button><button class="button button-primary" type="submit">Simpan retur</button></div></form></dialog>';

      var dialog = root.querySelector("[data-return-dialog]");
      var returnForm = root.querySelector("[data-return-form]");
      root.querySelectorAll("[data-close-return]").forEach(function (button) {
        button.addEventListener("click", function () { dialog.close(); });
      });
      root.querySelector("[data-print]").addEventListener("click", function () { window.print(); });
      var returnButton = root.querySelector("[data-open-return]");
      if (returnButton) returnButton.addEventListener("click", function () { dialog.showModal(); });
      returnForm.addEventListener("input", function () {
        var total = transaction.items.reduce(function (sum, item, index) {
          return sum + Number(returnForm.elements["quantity-" + index].value || 0) * Number(item.price);
        }, 0);
        root.querySelector("[data-refund-total]").textContent = window.POSApp.money(total);
      });
      returnForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var error = root.querySelector("[data-return-error]");
        var selected = [];
        transaction.items.forEach(function (item, index) {
          if (!selected) return;
          var quantity = Number(returnForm.elements["quantity-" + index].value || 0);
          var remaining = Number(item.quantity) - returnedQuantity(transaction, item);
          if (!Number.isInteger(quantity) || quantity < 0 || quantity > remaining) {
            selected = null;
            return;
          }
          if (quantity > 0) selected.push({ productId: item.id, name: item.name, quantity: quantity, price: Number(item.price) });
        });
        if (!selected) { error.textContent = "Jumlah retur melebihi sisa barang yang dapat diretur."; return; }
        if (!selected.length) { error.textContent = "Masukkan jumlah minimal satu barang untuk diproses."; return; }
        var products = window.POSStore.read("products");
        var missing = selected.find(function (item) { return !products.some(function (product) { return product.id === item.productId; }); });
        if (missing) { error.textContent = "Produk " + missing.name + " tidak ditemukan di katalog. Pulihkan produk tersebut sebelum memproses retur."; return; }
        var total = selected.reduce(function (sum, item) { return sum + item.quantity * item.price; }, 0);
        var date = new Date().toISOString();
        var returnRecord = {
          id: window.POSStore.id("RET"),
          transactionId: transaction.id,
          date: date,
          customer: transaction.customer,
          items: selected,
          total: total,
          method: "Refund - " + transaction.method,
          reason: String(returnForm.elements.reason.value).trim(),
          status: "Refund"
        };
        var amountReturnedBefore = returnedTotal(transaction);
        var previousPoints = Math.floor(Math.max(0, Number(transaction.total) - amountReturnedBefore) / 1000);
        var remainingPoints = Math.floor(Math.max(0, Number(transaction.total) - amountReturnedBefore - total) / 1000);
        var pointsReversed = transaction.customerId && Number(transaction.pointsEarned) > 0 ? Math.max(0, previousPoints - remainingPoints) : 0;
        returnRecord.pointsReversed = pointsReversed;
        if (!returnRecord.reason) { error.textContent = "Alasan retur wajib diisi."; return; }
        products = products.map(function (product) {
          var returnedItem = selected.find(function (item) { return item.productId === product.id; });
          return returnedItem ? Object.assign({}, product, { stock: Number(product.stock) + returnedItem.quantity }) : product;
        });
        transaction.returns = (transaction.returns || []).concat([returnRecord]);
        transaction.pointsReversed = Number(transaction.pointsReversed || 0) + pointsReversed;
        var transactions = window.POSStore.read("transactions").map(function (item) { return item.id === transaction.id ? transaction : item; });
        window.POSStore.write("products", products);
        if (pointsReversed > 0) {
          var customers = window.POSStore.read("customers").map(function (customer) {
            return customer.id === transaction.customerId ? Object.assign({}, customer, { points: Math.max(0, Number(customer.points || 0) - pointsReversed) }) : customer;
          });
          window.POSStore.write("customers", customers);
        }
        window.POSStore.write("transactions", transactions);
        window.POSStore.write("returns", [returnRecord].concat(window.POSStore.read("returns")));
        window.POSStore.write("payments", [Object.assign({}, returnRecord, { total: -total })].concat(window.POSStore.read("payments")));
        window.POSStore.write("stockLogs", selected.map(function (item) {
          return { id: window.POSStore.id("STK"), date: date, product: item.name, change: item.quantity, reason: "Retur " + returnRecord.id };
        }).concat(window.POSStore.read("stockLogs")));
        dialog.close();
        window.POSApp.toast("Retur berhasil dicatat dan stok diperbarui.");
        render();
      });
    }
    render();
  };
}());
