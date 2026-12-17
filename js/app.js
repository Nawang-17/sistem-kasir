(function () {
  "use strict";
  var page = document.body.getAttribute("data-page") || "dashboard";
  var config = window.NadevConfig;
  var definitions = {
    products: { title: "Produk", singular: "produk", prefix: "PRD", fields: [{ key: "name", label: "Nama produk", required: true }, { key: "sku", label: "SKU", required: true }, { key: "barcode", label: "Barcode" }, { key: "category", label: "Kategori", required: true }, { key: "price", label: "Harga jual", type: "number", required: true }, { key: "cost", label: "Harga modal", type: "number" }, { key: "stock", label: "Stok awal", type: "number", required: true }], columns: [["name", "Nama produk"], ["sku", "SKU"], ["barcode", "Barcode"], ["category", "Kategori"], ["price", "Harga jual", "money"], ["stock", "Stok", "stock"]] },
    categories: { title: "Kategori", singular: "kategori", prefix: "CAT", fields: [{ key: "name", label: "Nama kategori", required: true }, { key: "description", label: "Deskripsi" }], columns: [["name", "Nama kategori"], ["description", "Deskripsi"]] },
    customers: { title: "Member", singular: "member", prefix: "CUS", fields: [{ key: "name", label: "Nama member", required: true }, { key: "phone", label: "Nomor telepon", type: "tel", required: true }, { key: "email", label: "Email", type: "email" }, { key: "address", label: "Alamat" }], columns: [["memberCode", "ID member"], ["name", "Nama member"], ["phone", "Telepon"], ["points", "Poin", "points"]] },
    suppliers: { title: "Supplier", singular: "supplier", prefix: "SUP", fields: [{ key: "name", label: "Nama supplier", required: true }, { key: "contact", label: "Nama kontak" }, { key: "phone", label: "Nomor telepon" }, { key: "email", label: "Email", type: "email" }], columns: [["name", "Nama supplier"], ["contact", "Kontak"], ["phone", "Telepon"], ["email", "Email"]] },
    users: { title: "Pengguna", singular: "pengguna", prefix: "USR", fields: [{ key: "name", label: "Nama pengguna", required: true }, { key: "email", label: "Email", type: "email", required: true }, { key: "role", label: "Peran", required: true }, { key: "status", label: "Status", type: "select", options: ["Aktif", "Nonaktif"] }], columns: [["name", "Nama"], ["email", "Email"], ["role", "Peran"], ["status", "Status", "status"]] }
  };
  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }
  function money(value) {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value) || 0);
  }
  function date(value) {
    return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
  }
  function dateKey(value) {
    var parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "";
    return [parsed.getFullYear(), String(parsed.getMonth() + 1).padStart(2, "0"), String(parsed.getDate()).padStart(2, "0")].join("-");
  }
  function isWithinDateRange(value, from, to) {
    var key = dateKey(value);
    return Boolean(key) && (!from || key >= from) && (!to || key <= to);
  }
  function toast(message) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    window.clearTimeout(el._timer);
    el._timer = window.setTimeout(function () { el.classList.remove("is-visible"); }, 2800);
  }
  function pageUrl(href) {
    if (page === "dashboard") {
      href = href.replace(/^\.\.\//, "");
      return href === "dashboard.html" ? href : "pages/" + href;
    }
    return href;
  }
  function renderShell() {
    var root = document.getElementById("app");
    if (!root) return;
    if (!window.POSStore.session()) {
      location.replace(page === "dashboard" ? "login.html" : "../login.html");
      return;
    }
    var meta = config.pages[page] || config.pages.dashboard;
    var nav = config.nav.map(function (group) {
      return '<div class="nav-group"><p class="nav-label">' + escapeHtml(group.label) + '</p>' + group.items.map(function (item) {
        return '<a class="side-link ' + (item.id === page ? "is-active" : "") + '" href="' + pageUrl(item.href) + '"><span class="nav-icon">' + escapeHtml(item.icon) + '</span><span>' + escapeHtml(item.label) + '</span></a>';
      }).join("") + "</div>";
    }).join("");
    var user = window.POSStore.session();
    root.innerHTML = '<div class="app-layout"><div class="sidebar-scrim" data-menu-close></div>' +
      '<aside class="sidebar" id="sidebar"><a class="brand" href="' + (page === "dashboard" ? "dashboard.html" : "../dashboard.html") + '"><span class="brand-mark">N</span><span>Nadev<span class="brand-light">POS</span></span></a>' +
      '<div class="store-switch"><span class="store-icon">T</span><span><strong>' + escapeHtml(window.POSStore.read("settings").storeName) + '</strong><small>Cabang utama</small></span><span class="chevron">⌄</span></div>' +
      '<nav class="side-nav" aria-label="Navigasi utama">' + nav + '</nav><div class="sidebar-bottom"><div class="help-card"><span class="help-icon">✦</span><strong>Butuh bantuan?</strong><small>Hubungi tim dukungan kami.</small><a href="mailto:bantuan@nadev.id">Hubungi kami <span>→</span></a></div>' +
      '<a class="side-link logout-link" href="' + (page === "dashboard" ? "logout.html" : "../logout.html") + '"><span class="nav-icon">↪</span><span>Keluar</span></a></div></aside>' +
      '<div class="main-column"><header class="topbar"><button class="icon-button mobile-menu" type="button" aria-label="Buka navigasi" data-menu-toggle>☰</button>' +
      '<label class="global-search"><span>⌕</span><input type="search" placeholder="Cari menu..." aria-label="Cari menu" data-menu-search><kbd>Ctrl K</kbd></label>' +
      '<div class="topbar-actions"><button class="icon-button notification-button" aria-label="Notifikasi" type="button">♧<i></i></button><span class="topbar-divider"></span><div class="user-chip"><span class="avatar">' + escapeHtml((user.name || "AN").split(/\s+/).map(function (part) { return part[0]; }).join("").slice(0, 2)) + '</span><span><strong>' + escapeHtml(user.name) + '</strong><small>' + escapeHtml(user.role || "Pengguna") + '</small></span><span class="chevron">⌄</span></div></div></header>' +
      '<main class="main-content"><div class="page-heading"><div><p class="eyebrow">NADEV POS / ' + escapeHtml(meta.title.toUpperCase()) + '</p><h1>' + escapeHtml(meta.title) + '</h1><p class="page-subtitle">' + escapeHtml(meta.subtitle) + '</p></div><div class="heading-actions"><span class="today-date">' + date(new Date()) + '</span></div></div><div id="page-content"></div>' +
      '<footer class="app-footer"><span>© ' + new Date().getFullYear() + ' Nadev POS</span><span>Dirancang untuk membantu bisnis Anda berkembang <b>♥</b></span></footer></main></div><div class="toast" id="toast" role="status" aria-live="polite"></div></div>';
    root.querySelector("[data-menu-toggle]").addEventListener("click", function () { root.querySelector(".app-layout").classList.toggle("menu-open"); });
    root.querySelector("[data-menu-close]").addEventListener("click", function () { root.querySelector(".app-layout").classList.remove("menu-open"); });
    root.querySelector("[data-menu-search]").addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        var term = event.target.value.trim().toLowerCase();
        var link = Array.prototype.find.call(root.querySelectorAll(".side-link"), function (node) { return node.textContent.toLowerCase().indexOf(term) !== -1; });
        if (link) location.href = link.href;
      }
    });
    document.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); root.querySelector("[data-menu-search]").focus(); }
    });
  }
  function renderCell(value, kind) {
    if (kind === "money") return money(value);
    if (kind === "stock") {
      var limit = Number(window.POSStore.read("settings").lowStockLimit);
      return '<span class="stock-pill ' + (Number(value) < limit ? "stock-low" : "") + '">' + escapeHtml(value) + ' unit</span>';
    }
    if (kind === "points") return '<span class="points-pill">' + escapeHtml(Number(value) || 0) + ' poin</span>';
    if (kind === "status") return '<span class="status-pill ' + (value === "Aktif" ? "status-success" : "status-muted") + '">' + escapeHtml(value || "-") + "</span>";
    return escapeHtml(value || "-");
  }
  function renderCrud(key) {
    var definition = definitions[key];
    var rows = window.POSStore.read(key);
    var root = document.getElementById("page-content");
    root.innerHTML = '<section class="panel"><div class="panel-toolbar"><div><h2>Daftar ' + definition.title.toLowerCase() + '</h2><p class="muted">Terdapat <strong data-row-count>' + rows.length + '</strong> data tersimpan.</p></div><div class="toolbar-actions"><label class="table-search"><span>⌕</span><input type="search" placeholder="Cari ' + definition.singular + '..." data-table-search></label><button class="button button-primary" type="button" data-add>＋ Tambah ' + definition.singular + '</button></div></div><div class="table-wrap"><table class="data-table"><thead><tr>' + definition.columns.map(function (col) { return "<th>" + escapeHtml(col[1]) + "</th>"; }).join("") + '<th class="actions-heading">Aksi</th></tr></thead><tbody data-table-body></tbody></table></div><div class="empty-state" data-empty hidden><span>⌕</span><strong>Data tidak ditemukan</strong><small>Coba ubah kata kunci pencarian Anda.</small></div></section><dialog class="form-dialog" data-dialog><form data-record-form><div class="dialog-heading"><div><p class="eyebrow">FORM DATA</p><h2 data-dialog-title></h2></div><button class="icon-button" type="button" data-dialog-close aria-label="Tutup">×</button></div><div class="dialog-fields" data-dialog-fields></div><p class="form-error" data-form-error></p><div class="dialog-actions"><button class="button button-quiet" type="button" data-dialog-close>Batal</button><button class="button button-primary" type="submit">Simpan data</button></div></form></dialog>';
    var tbody = root.querySelector("[data-table-body]");
    function draw(filter) {
      var filtered = rows.filter(function (row) { return !filter || Object.keys(row).some(function (field) { return String(row[field]).toLowerCase().indexOf(filter) !== -1; }); });
      tbody.innerHTML = filtered.map(function (row) {
        return "<tr>" + definition.columns.map(function (column) { return "<td>" + renderCell(row[column[0]], column[2]) + "</td>"; }).join("") + '<td class="row-actions"><button class="text-button" type="button" data-edit="' + escapeHtml(row.id) + '">Edit</button><button class="text-button text-danger" type="button" data-delete="' + escapeHtml(row.id) + '">Hapus</button></td></tr>';
      }).join("");
      root.querySelector("[data-row-count]").textContent = filtered.length;
      root.querySelector("[data-empty]").hidden = filtered.length > 0;
    }
    function openForm(row) {
      var dialog = root.querySelector("[data-dialog]");
      root.querySelector("[data-dialog-title]").textContent = row ? "Edit " + definition.singular : "Tambah " + definition.singular;
      root.querySelector("[data-form-error]").textContent = "";
      root.querySelector("[data-dialog-fields]").innerHTML = definition.fields.map(function (field) {
        var value = row && row[field.key] != null ? row[field.key] : "";
        if (field.type === "select") return '<label>' + escapeHtml(field.label) + '<select name="' + escapeHtml(field.key) + '">' + (field.options || []).map(function (option) { return '<option ' + (value === option ? "selected" : "") + '>' + escapeHtml(option) + "</option>"; }).join("") + "</select></label>";
        return '<label>' + escapeHtml(field.label) + '<input name="' + escapeHtml(field.key) + '" type="' + (field.type || "text") + '" value="' + escapeHtml(value) + '" ' + (field.required ? "required" : "") + (field.type === "number" ? ' min="0" step="1"' : "") + '></label>';
      }).join("");
      dialog.showModal();
      var form = root.querySelector("[data-record-form]");
      form.onsubmit = function (event) {
        event.preventDefault();
        var values = new FormData(form);
        var record = row ? Object.assign({}, row) : { id: window.POSStore.id(definition.prefix) };
        definition.fields.forEach(function (field) {
          var value = values.get(field.key);
          record[field.key] = field.type === "number" ? Number(value || 0) : String(value || "").trim();
        });
        if (key === "products") {
          var recordCodes = [record.sku, record.barcode].filter(Boolean).map(function (code) { return code.trim().toLowerCase(); });
          var duplicate = rows.some(function (item) {
            if (item.id === record.id) return false;
            return [item.sku, item.barcode].filter(Boolean).some(function (code) { return recordCodes.indexOf(code.trim().toLowerCase()) !== -1; });
          });
          if (duplicate) {
            root.querySelector("[data-form-error]").textContent = "SKU dan barcode harus unik; kode ini sudah digunakan produk lain.";
            return;
          }
        }
        if (key === "customers") {
          var phone = record.phone.replace(/[\s()+-]/g, "");
          var duplicatePhone = phone && rows.some(function (item) {
            return item.id !== record.id && item.name !== "Pelanggan Umum" && String(item.phone || "").replace(/[\s()+-]/g, "") === phone;
          });
          if (duplicatePhone) {
            root.querySelector("[data-form-error]").textContent = "Nomor telepon ini sudah terdaftar sebagai member.";
            return;
          }
          record.memberCode = record.name === "Pelanggan Umum" ? "" : row ? row.memberCode || "MBR-" + String(row.id).replace(/^CUS-/, "") : "MBR-" + String(record.id).replace(/^CUS-/, "");
          record.points = row ? Number(row.points) || 0 : 0;
        }
        rows = row ? rows.map(function (item) { return item.id === row.id ? record : item; }) : [record].concat(rows);
        window.POSStore.write(key, rows);
        dialog.close();
        draw(root.querySelector("[data-table-search]").value.trim().toLowerCase());
        toast(definition.singular + " berhasil " + (row ? "diperbarui." : "ditambahkan."));
      };
    }
    root.querySelectorAll("[data-dialog-close]").forEach(function (button) {
      button.addEventListener("click", function () { root.querySelector("[data-dialog]").close(); });
    });
    root.querySelector("[data-add]").addEventListener("click", function () { openForm(null); });
    root.querySelector("[data-table-search]").addEventListener("input", function (event) { draw(event.target.value.trim().toLowerCase()); });
    tbody.addEventListener("click", function (event) {
      var editId = event.target.getAttribute("data-edit");
      var deleteId = event.target.getAttribute("data-delete");
      if (editId) openForm(rows.find(function (row) { return row.id === editId; }));
      if (deleteId) {
        var record = rows.find(function (row) { return row.id === deleteId; });
        if (record && window.confirm('Hapus "' + (record.name || record.id) + '"?')) {
          rows = rows.filter(function (row) { return row.id !== deleteId; });
          window.POSStore.write(key, rows);
          draw(root.querySelector("[data-table-search]").value.trim().toLowerCase());
          toast("Data berhasil dihapus.");
        }
      }
    });
    draw("");
  }
  function renderTransactions(key) {
    var rows = window.POSStore.read(key);
    var transactions = window.POSStore.read("transactions");
    var isPayments = key === "payments";
    var root = document.getElementById("page-content");
    var title = isPayments ? "Riwayat pembayaran" : "Semua transaksi";
    root.innerHTML = '<section class="panel"><div class="panel-toolbar transaction-toolbar"><div><h2>' + title + '</h2><p class="muted">Seluruh riwayat ditampilkan secara default. Menampilkan <strong data-row-count>' + rows.length + '</strong> dari ' + rows.length + ' data.</p></div><div class="transaction-filters"><label class="table-search"><span>⌕</span><input type="search" placeholder="Cari nomor transaksi..." aria-label="Cari transaksi" data-search></label><label class="date-control">Dari<input type="date" aria-label="Tanggal mulai" data-date-from></label><label class="date-control">Sampai<input type="date" aria-label="Tanggal akhir" data-date-to></label><button class="button button-secondary date-reset" type="button" data-reset-dates>Reset tanggal</button></div></div><p class="date-filter-error" data-range-error role="alert"></p><div class="table-wrap"><table class="data-table"><thead><tr><th>Nomor transaksi</th><th>Tanggal</th><th>Pelanggan</th><th>' + (isPayments ? "Metode" : "Item") + '</th><th>Total</th><th>Status</th>' + (isPayments ? "" : "<th>Aksi</th>") + '</tr></thead><tbody data-body></tbody></table></div><div class="empty-state" data-empty hidden><span>▤</span><strong>Data tidak ditemukan</strong><small>Ubah rentang tanggal atau kata kunci pencarian.</small></div></section>';
    function draw() {
      var from = root.querySelector("[data-date-from]").value;
      var to = root.querySelector("[data-date-to]").value;
      var filter = root.querySelector("[data-search]").value.trim().toLowerCase();
      var invalidRange = Boolean(from && to && from > to);
      root.querySelector("[data-range-error]").textContent = invalidRange ? "Tanggal mulai tidak boleh setelah tanggal akhir." : "";
      var list = invalidRange ? [] : rows.filter(function (row) {
        var matchesSearch = !filter || (row.id + " " + row.customer + " " + row.method).toLowerCase().indexOf(filter) >= 0;
        return matchesSearch && isWithinDateRange(row.date, from, to);
      });
      root.querySelector("[data-body]").innerHTML = list.map(function (row) {
        var sale = isPayments ? null : transactions.find(function (item) { return item.id === row.id; });
        var saleReturns = sale ? sale.returns || [] : [];
        var hasReturns = saleReturns.length > 0;
        var fullyReturned = sale && sale.items.every(function (saleItem) {
          var count = saleReturns.reduce(function (sum, entry) {
            return sum + (entry.items || []).reduce(function (subtotal, item) {
              return subtotal + (item.productId === saleItem.id ? Number(item.quantity) : 0);
            }, 0);
          }, 0);
          return count >= Number(saleItem.quantity);
        });
        var status = isPayments ? (row.status || "Lunas") : (fullyReturned && hasReturns ? "Diretur" : hasReturns ? "Retur sebagian" : row.status || "Lunas");
        var badge = '<span class="status-pill ' + (status === "Lunas" ? "status-success" : "status-warning") + '">' + escapeHtml(status) + "</span>";
        return "<tr><td><strong>" + escapeHtml(row.id) + "</strong></td><td>" + date(row.date) + "</td><td>" + escapeHtml(row.customer || "Pelanggan Umum") + "</td><td>" + escapeHtml(isPayments ? row.method : (row.items || []).length + " produk") + "</td><td>" + money(row.total) + "</td><td>" + badge + "</td>" + (isPayments ? "" : '<td><a class="text-button" href="detail-transaksi.html?id=' + encodeURIComponent(row.id) + '">Detail</a></td>') + "</tr>";
      }).join("");
      root.querySelector("[data-row-count]").textContent = list.length;
      root.querySelector("[data-empty]").hidden = list.length > 0;
    }
    root.querySelector("[data-search]").addEventListener("input", draw);
    root.querySelector("[data-date-from]").addEventListener("change", draw);
    root.querySelector("[data-date-to]").addEventListener("change", draw);
    root.querySelector("[data-reset-dates]").addEventListener("click", function () {
      root.querySelector("[data-date-from]").value = "";
      root.querySelector("[data-date-to]").value = "";
      draw();
    });
    draw();
  }
  function start() {
    renderShell();
    if (!document.getElementById("page-content")) return;
    var handlers = window.POSPages || {};
    if (typeof handlers[page] === "function") handlers[page]();
    else if (page === "transaksi") renderTransactions("transactions");
    else if (page === "pembayaran") renderTransactions("payments");
  }
  window.POSApp = { escapeHtml: escapeHtml, money: money, date: date, dateKey: dateKey, isWithinDateRange: isWithinDateRange, toast: toast, renderCrud: renderCrud, renderTransactions: renderTransactions };
  document.addEventListener("DOMContentLoaded", start);
}());
