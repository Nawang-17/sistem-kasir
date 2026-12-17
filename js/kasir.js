(function () {
  "use strict";
  window.POSPages = window.POSPages || {};
  window.POSPages.kasir = function () {
    var products = window.POSStore.read("products");
    var customers = window.POSStore.read("customers");
    var heldCarts = window.POSStore.read("heldCarts");
    var cart = [];
    var root = document.getElementById("page-content");
    root.innerHTML = '<div class="pos-layout"><section class="pos-products"><div class="barcode-panel"><form class="barcode-scan-form" data-scan-form><span class="barcode-icon">▦</span><input type="text" autocomplete="off" placeholder="Scan barcode atau ketik SKU, lalu Enter" aria-label="Scan barcode atau SKU" data-barcode-input><button class="button button-primary" type="submit">Tambah</button></form><small>Kompatibel dengan scanner USB/Bluetooth yang mengirimkan kode seperti keyboard.</small></div><div class="pos-search-row"><label class="table-search pos-search"><span>⌕</span><input type="search" placeholder="Cari nama atau SKU produk..." data-product-search></label><span class="muted">' + products.length + ' produk</span></div><div class="product-grid" data-product-grid></div></section>' +
      '<aside class="panel cart-panel"><div class="cart-heading"><div><h2>Pesanan</h2><p class="muted"><span data-cart-count>0</span> item dipilih</p></div><div class="cart-heading-actions"><button class="text-button" type="button" data-hold disabled>Tahan</button><button class="text-button" type="button" data-held-open>Ditahan <span class="held-count" data-held-count>0</span></button><button class="text-button text-danger" type="button" data-clear>Hapus semua</button></div></div><label class="field-label">Pelanggan / member<select data-customer><option value="Pelanggan Umum">Pelanggan Umum</option>' + customers.filter(function (item) { return item.name !== "Pelanggan Umum"; }).map(function (item) { return '<option value="' + window.POSApp.escapeHtml(item.id) + '">' + window.POSApp.escapeHtml(item.name) + ' · ' + window.POSApp.escapeHtml(item.memberCode || "Member") + ' · ' + (Number(item.points) || 0) + ' poin</option>'; }).join("") + '</select></label><div class="cart-items" data-cart-items></div><div class="cart-bottom"><div class="total-line"><span>Subtotal</span><strong data-subtotal>Rp0</strong></div><div class="total-line"><span>Pajak</span><strong>Rp0</strong></div><div class="total-line grand-total"><span>Total</span><strong data-total>Rp0</strong></div><button class="button button-primary button-wide checkout-button" type="button" data-checkout disabled>Lanjut ke pembayaran <span>→</span></button></div></aside></div>' +
      '<dialog class="form-dialog payment-dialog" data-payment-dialog><form method="dialog" data-payment-form><div class="dialog-heading"><div><p class="eyebrow">SELESAIKAN PESANAN</p><h2>Pembayaran</h2></div><button class="icon-button" value="cancel" aria-label="Tutup">×</button></div><div class="payment-summary"><span>Total yang harus dibayar</span><strong data-payment-total></strong></div><label>Metode pembayaran<select name="method"><option>Tunai</option><option>Kartu debit</option><option>Transfer bank</option><option>QRIS</option></select></label><label>Jumlah dibayar<input name="paid" type="number" min="0" step="1" required></label><p class="change-line">Kembalian <strong data-change>Rp0</strong></p><p class="form-error" data-payment-error></p><div class="dialog-actions"><button class="button button-quiet" value="cancel">Batal</button><button class="button button-primary" type="submit" value="complete">Selesaikan transaksi</button></div></form></dialog>' +
      '<dialog class="form-dialog hold-dialog" data-hold-dialog><div class="hold-dialog-content"><div class="dialog-heading"><div><p class="eyebrow">PESANAN SEMENTARA</p><h2>Pesanan ditahan</h2></div><button class="icon-button" type="button" data-close-held aria-label="Tutup">×</button></div><p class="muted hold-dialog-hint">Pilih pesanan untuk dilanjutkan. Keranjang aktif akan disimpan dulu jika masih berisi barang.</p><div class="held-order-list" data-held-list></div><div class="dialog-actions"><button class="button button-quiet" type="button" data-close-held>Tutup</button></div></div></dialog>';
    var grid = root.querySelector("[data-product-grid]");
    function renderProducts(filter) {
      var matched = products.filter(function (item) { return (item.name + " " + item.sku + " " + (item.barcode || "")).toLowerCase().indexOf(filter) >= 0; });
      grid.innerHTML = matched.map(function (item) { return '<button class="product-card" type="button" data-product="' + window.POSApp.escapeHtml(item.id) + '" ' + (Number(item.stock) < 1 ? "disabled" : "") + '><span class="product-art">' + window.POSApp.escapeHtml(item.name.slice(0, 1)) + '</span><span class="product-info"><strong>' + window.POSApp.escapeHtml(item.name) + '</strong><small>' + window.POSApp.escapeHtml(item.category) + ' · Stok ' + item.stock + '</small><b>' + window.POSApp.money(item.price) + '</b></span><span class="add-product">＋</span></button>'; }).join("") || '<div class="empty-inline">Produk tidak ditemukan.</div>';
    }
    function addToCart(product) {
      if (!product || Number(product.stock) < 1) { window.POSApp.toast("Produk tidak ditemukan atau stok habis."); return false; }
      var existing = cart.find(function (item) { return item.id === product.id; });
      if (existing) {
        if (existing.quantity >= product.stock) { window.POSApp.toast("Jumlah melebihi stok tersedia."); return false; }
        existing.quantity += 1;
      } else cart.push({ id: product.id, name: product.name, price: Number(product.price), quantity: 1 });
      renderCart();
      return true;
    }
    function renderCart() {
      var count = cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
      var total = cart.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);
      root.querySelector("[data-cart-count]").textContent = count;
      root.querySelector("[data-subtotal]").textContent = window.POSApp.money(total);
      root.querySelector("[data-total]").textContent = window.POSApp.money(total);
      root.querySelector("[data-checkout]").disabled = !cart.length;
      root.querySelector("[data-hold]").disabled = !cart.length;
      root.querySelector("[data-cart-items]").innerHTML = cart.map(function (item) { return '<div class="cart-item"><span class="product-avatar">' + window.POSApp.escapeHtml(item.name.slice(0, 1)) + '</span><div class="cart-item-info"><strong>' + window.POSApp.escapeHtml(item.name) + '</strong><small>' + window.POSApp.money(item.price) + '</small><div class="quantity-control"><button type="button" data-quantity="' + window.POSApp.escapeHtml(item.id) + '" data-delta="-1" aria-label="Kurangi">−</button><span>' + item.quantity + '</span><button type="button" data-quantity="' + window.POSApp.escapeHtml(item.id) + '" data-delta="1" aria-label="Tambah">＋</button></div></div><strong class="cart-item-total">' + window.POSApp.money(item.price * item.quantity) + '</strong><button class="remove-item" type="button" data-remove="' + window.POSApp.escapeHtml(item.id) + '" aria-label="Hapus produk">×</button></div>'; }).join("") || '<div class="cart-empty"><span>▣</span><strong>Pesanan masih kosong</strong><small>Pilih produk untuk memulai.</small></div>';
    }
    function renderHeldOrders() {
      root.querySelector("[data-held-count]").textContent = heldCarts.length;
      root.querySelector("[data-held-list]").innerHTML = heldCarts.map(function (held) {
        var quantity = held.items.reduce(function (sum, item) { return sum + Number(item.quantity); }, 0);
        var total = held.items.reduce(function (sum, item) { return sum + Number(item.price) * Number(item.quantity); }, 0);
        return '<article class="held-order-card"><div class="held-order-copy"><strong>' + window.POSApp.escapeHtml(held.customer || "Pelanggan Umum") + '</strong><small>' + window.POSApp.escapeHtml(held.id) + ' · ' + quantity + ' item · ' + window.POSApp.date(held.date) + '</small><b>' + window.POSApp.money(total) + '</b></div><div class="held-order-actions"><button class="button button-primary" type="button" data-restore-hold="' + window.POSApp.escapeHtml(held.id) + '">Lanjutkan</button><button class="text-button text-danger" type="button" data-delete-hold="' + window.POSApp.escapeHtml(held.id) + '">Hapus</button></div></article>';
      }).join("") || '<div class="empty-inline">Belum ada pesanan yang ditahan.</div>';
    }
    function saveCurrentOrder(showMessage) {
      if (!cart.length) return false;
      var customerSelect = root.querySelector("[data-customer]");
      var selectedCustomer = customers.find(function (item) { return item.id === customerSelect.value; });
      heldCarts = [{
        id: window.POSStore.id("HLD"),
        date: new Date().toISOString(),
        customerId: selectedCustomer ? selectedCustomer.id : null,
        customer: selectedCustomer ? selectedCustomer.name : "Pelanggan Umum",
        items: cart.map(function (item) { return Object.assign({}, item); })
      }].concat(heldCarts);
      window.POSStore.write("heldCarts", heldCarts);
      cart = [];
      root.querySelector("[data-customer]").value = "Pelanggan Umum";
      renderCart();
      renderHeldOrders();
      if (showMessage) window.POSApp.toast("Pesanan berhasil ditahan.");
      return true;
    }
    grid.addEventListener("click", function (event) {
      var button = event.target.closest("[data-product]");
      if (!button) return;
      var product = products.find(function (item) { return item.id === button.getAttribute("data-product"); });
      addToCart(product);
      if (window.matchMedia("(pointer: fine)").matches) root.querySelector("[data-barcode-input]").focus();
    });
    root.querySelector("[data-scan-form]").addEventListener("submit", function (event) {
      event.preventDefault();
      var input = root.querySelector("[data-barcode-input]");
      var code = input.value.trim().toLowerCase();
      if (!code) return;
      var product = products.find(function (item) {
        return String(item.barcode || "").trim().toLowerCase() === code || String(item.sku || "").trim().toLowerCase() === code;
      });
      if (addToCart(product)) window.POSApp.toast("Produk ditambahkan dari hasil scan.");
      input.value = "";
      input.focus();
    });
    root.querySelector("[data-cart-items]").addEventListener("click", function (event) {
      var id = event.target.getAttribute("data-quantity");
      var removeId = event.target.getAttribute("data-remove");
      if (id) {
        var item = cart.find(function (row) { return row.id === id; });
        var delta = Number(event.target.getAttribute("data-delta"));
        var product = products.find(function (row) { return row.id === id; });
        if (delta > 0 && item.quantity >= product.stock) { window.POSApp.toast("Jumlah melebihi stok tersedia."); return; }
        item.quantity += delta;
        if (item.quantity < 1) cart = cart.filter(function (row) { return row.id !== id; });
        renderCart();
      }
      if (removeId) { cart = cart.filter(function (row) { return row.id !== removeId; }); renderCart(); }
    });
    root.querySelector("[data-hold]").addEventListener("click", function () { saveCurrentOrder(true); });
    root.querySelector("[data-held-open]").addEventListener("click", function () { root.querySelector("[data-hold-dialog]").showModal(); });
    root.querySelectorAll("[data-close-held]").forEach(function (button) {
      button.addEventListener("click", function () { root.querySelector("[data-hold-dialog]").close(); });
    });
    root.querySelector("[data-held-list]").addEventListener("click", function (event) {
      var deleteId = event.target.getAttribute("data-delete-hold");
      var restoreId = event.target.getAttribute("data-restore-hold");
      if (deleteId) {
        var heldToDelete = heldCarts.find(function (item) { return item.id === deleteId; });
        if (heldToDelete && window.confirm("Hapus pesanan tertahan ini?")) {
          heldCarts = heldCarts.filter(function (item) { return item.id !== deleteId; });
          window.POSStore.write("heldCarts", heldCarts);
          renderHeldOrders();
          window.POSApp.toast("Pesanan tertahan dihapus.");
        }
      }
      if (restoreId) {
        var heldToRestore = heldCarts.find(function (item) { return item.id === restoreId; });
        if (!heldToRestore) return;
        var unavailable = heldToRestore.items.find(function (heldItem) {
          var product = products.find(function (item) { return item.id === heldItem.id; });
          return !product || Number(product.stock) < Number(heldItem.quantity);
        });
        if (unavailable) {
          window.POSApp.toast("Stok " + unavailable.name + " tidak mencukupi untuk melanjutkan pesanan.");
          return;
        }
        if (cart.length && !window.confirm("Keranjang aktif akan ditahan otomatis sebelum pesanan ini dilanjutkan. Lanjutkan?")) return;
        if (cart.length) saveCurrentOrder(false);
        cart = heldToRestore.items.map(function (item) { return Object.assign({}, item); });
        var customerSelect = root.querySelector("[data-customer]");
        var savedCustomer = customers.find(function (item) { return item.id === heldToRestore.customerId || item.name === heldToRestore.customer; });
        customerSelect.value = savedCustomer ? savedCustomer.id : "Pelanggan Umum";
        if (!customerSelect.value) customerSelect.value = "Pelanggan Umum";
        heldCarts = heldCarts.filter(function (item) { return item.id !== restoreId; });
        window.POSStore.write("heldCarts", heldCarts);
        renderCart();
        renderHeldOrders();
        root.querySelector("[data-hold-dialog]").close();
        window.POSApp.toast("Pesanan dilanjutkan.");
      }
    });
    root.querySelector("[data-clear]").addEventListener("click", function () { cart = []; renderCart(); });
    root.querySelector("[data-product-search]").addEventListener("input", function (event) { renderProducts(event.target.value.trim().toLowerCase()); });
    root.querySelector("[data-checkout]").addEventListener("click", function () {
      var total = cart.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);
      var dialog = root.querySelector("[data-payment-dialog]");
      var form = root.querySelector("[data-payment-form]");
      root.querySelector("[data-payment-total]").textContent = window.POSApp.money(total);
      form.elements.paid.value = total;
      root.querySelector("[data-change]").textContent = window.POSApp.money(0);
      dialog.showModal();
      form.elements.paid.focus();
    });
    root.querySelector('[name="paid"]').addEventListener("input", function (event) {
      var amount = cart.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);
      root.querySelector("[data-change]").textContent = window.POSApp.money(Math.max(0, Number(event.target.value) - amount));
    });
    root.querySelector("[data-payment-form]").addEventListener("submit", function (event) {
      if (event.submitter && event.submitter.value === "cancel") return;
      event.preventDefault();
      var form = event.currentTarget;
      var total = cart.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);
      var paid = Number(form.elements.paid.value);
      var error = root.querySelector("[data-payment-error]");
      if (paid < total) { error.textContent = "Jumlah pembayaran masih kurang."; return; }
      for (var i = 0; i < cart.length; i++) {
        var liveProduct = products.find(function (item) { return item.id === cart[i].id; });
        if (!liveProduct || Number(liveProduct.stock) < cart[i].quantity) { error.textContent = "Stok " + (liveProduct ? liveProduct.name : "produk") + " tidak mencukupi."; return; }
      }
      var transactionId = window.POSStore.id("TRX");
      var selectedCustomer = customers.find(function (item) { return item.id === root.querySelector("[data-customer]").value; });
      var pointsEarned = selectedCustomer && selectedCustomer.name !== "Pelanggan Umum" ? Math.floor(total / 1000) : 0;
      var transaction = { id: transactionId, date: new Date().toISOString(), customer: selectedCustomer ? selectedCustomer.name : "Pelanggan Umum", customerId: selectedCustomer ? selectedCustomer.id : null, pointsEarned: pointsEarned, items: cart.map(function (item) { return Object.assign({}, item); }), total: total, paid: paid, change: paid - total, method: form.elements.method.value, status: "Lunas" };
      products = products.map(function (product) {
        var sold = cart.find(function (item) { return item.id === product.id; });
        return sold ? Object.assign({}, product, { stock: Number(product.stock) - sold.quantity }) : product;
      });
      window.POSStore.write("products", products);
      if (pointsEarned > 0) {
        customers = customers.map(function (customer) {
          return customer.id === selectedCustomer.id ? Object.assign({}, customer, { points: Number(customer.points || 0) + pointsEarned }) : customer;
        });
        window.POSStore.write("customers", customers);
      }
      window.POSStore.write("transactions", [transaction].concat(window.POSStore.read("transactions")));
      window.POSStore.write("payments", [{ id: transactionId, date: transaction.date, customer: transaction.customer, total: total, method: transaction.method, status: transaction.status }].concat(window.POSStore.read("payments")));
      window.POSStore.write("stockLogs", cart.map(function (item) { return { id: window.POSStore.id("STK"), date: transaction.date, product: item.name, change: -item.quantity, reason: "Penjualan " + transactionId }; }).concat(window.POSStore.read("stockLogs")));
      root.querySelector("[data-payment-dialog]").close();
      window.POSApp.toast("Transaksi berhasil disimpan.");
      location.href = "detail-transaksi.html?id=" + encodeURIComponent(transactionId);
    });
    renderProducts("");
    renderCart();
    renderHeldOrders();
    if (window.matchMedia("(pointer: fine)").matches) root.querySelector("[data-barcode-input]").focus();
  };
}());
