(function () {
  "use strict";
  var PREFIX = "nadev_pos_";
  var seed = {
    products: [
      { id: "PRD-001", name: "Kopi Arabika 250g", category: "Minuman", price: 85000, cost: 59000, stock: 24, sku: "KOP-250", barcode: "8901234567890", unit: "pcs" },
      { id: "PRD-002", name: "Teh Melati Premium", category: "Minuman", price: 32000, cost: 21000, stock: 8, sku: "TEH-100", barcode: "8901234567883", unit: "pcs" },
      { id: "PRD-003", name: "Roti Sourdough", category: "Makanan", price: 45000, cost: 27000, stock: 16, sku: "ROT-SD1", barcode: "8901234567876", unit: "pcs" },
      { id: "PRD-004", name: "Susu Oat 1L", category: "Minuman", price: 38000, cost: 26000, stock: 5, sku: "SUS-OAT", barcode: "8901234567869", unit: "pcs" },
      { id: "PRD-005", name: "Granola Madu", category: "Makanan", price: 67000, cost: 43000, stock: 19, sku: "GRA-MAD", barcode: "8901234567852", unit: "pcs" },
      { id: "PRD-006", name: "Cangkir Keramik", category: "Peralatan", price: 55000, cost: 30000, stock: 2, sku: "CNG-KRM", barcode: "8901234567845", unit: "pcs" }
    ],
    categories: [{ id: "CAT-01", name: "Minuman", description: "Kopi, teh, dan minuman lainnya" }, { id: "CAT-02", name: "Makanan", description: "Roti dan makanan ringan" }, { id: "CAT-03", name: "Peralatan", description: "Peralatan dan merchandise" }],
    customers: [{ id: "CUS-001", name: "Pelanggan Umum", phone: "-", email: "-", address: "-", memberCode: "", points: 0 }, { id: "CUS-002", name: "Dina Permata", phone: "0812-3456-7890", email: "dina@email.com", address: "Bandung", memberCode: "MBR-002", points: 0 }],
    suppliers: [{ id: "SUP-001", name: "PT Aviero", contact: "Aditiya", phone: "021-555-0190", email: "sales@pangan.id" }],
    users: [{ id: "USR-001", name: "Admin Nadev", email: "admin@nadev.id", role: "Administrator", status: "Aktif" }],
    transactions: [],
    payments: [],
    returns: [],
    heldCarts: [],
    stockLogs: [],
    settings: { storeName: "Toko Nadev", address: "Jl. Merdeka No. 10, Bandung", phone: "022-7000-1234", currency: "IDR", lowStockLimit: 10 }
  };

  function parse(value, fallback) {
    try { return value === null ? fallback : JSON.parse(value); }
    catch (error) { console.error("Data Nadev POS tidak dapat dibaca.", error); return fallback; }
  }
  function read(key) {
    var value = localStorage.getItem(PREFIX + key);
    if (value === null && Object.prototype.hasOwnProperty.call(seed, key)) {
      localStorage.setItem(PREFIX + key, JSON.stringify(seed[key]));
      return JSON.parse(JSON.stringify(seed[key]));
    }
    var records = parse(value, []);
    if (key === "customers" && Array.isArray(records)) {
      var changed = false;
      records = records.map(function (customer) {
        var isGeneral = customer.name === "Pelanggan Umum";
        var updated = Object.assign({}, customer);
        if (updated.memberCode == null) {
          updated.memberCode = isGeneral ? "" : "MBR-" + String(customer.id || "").replace(/^CUS-/, "");
          changed = true;
        }
        if (updated.points == null || !Number.isFinite(Number(updated.points))) {
          updated.points = 0;
          changed = true;
        } else {
          if (typeof updated.points !== "number") changed = true;
          updated.points = Number(updated.points);
        }
        return updated;
      });
      if (changed) localStorage.setItem(PREFIX + key, JSON.stringify(records));
    }
    if (key === "suppliers" && Array.isArray(records)) {
      var suppliersChanged = false;
      records = records.map(function (supplier) {
        if (supplier.id === "SUP-001" && supplier.name === "PT Pangan Sejahtera") {
          suppliersChanged = true;
          return Object.assign({}, supplier, { name: "PT Aviero", contact: "Aditiya" });
        }
        return supplier;
      });
      if (suppliersChanged) localStorage.setItem(PREFIX + key, JSON.stringify(records));
    }
    return records;
  }
  function write(key, value) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return value;
  }
  function id(prefix) {
    return prefix + "-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
  }
  window.POSStore = {
    read: read,
    write: write,
    id: id,
    session: function () { return parse(localStorage.getItem("nadev_pos_session"), null); },
    setSession: function (session) { localStorage.setItem("nadev_pos_session", JSON.stringify(session)); },
    clearSession: function () { localStorage.removeItem("nadev_pos_session"); },
    reset: function () {
      Object.keys(seed).forEach(function (key) { localStorage.removeItem(PREFIX + key); });
    }
  };
}());
