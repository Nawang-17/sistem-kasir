(function () {
  "use strict";
  var form = document.getElementById("login-form");
  if (!form) return;
  if (window.POSStore.session()) location.replace("dashboard.html");
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var values = new FormData(form);
    var username = String(values.get("username") || "").trim();
    var password = String(values.get("password") || "");
    if ((username.toLowerCase() === "admin" || username.toLowerCase() === "admin@nadev.id") && password === "admin123") {
      window.POSStore.setSession({ name: "Admin Nadev", role: "Administrator", loggedInAt: new Date().toISOString() });
      location.replace("dashboard.html");
      return;
    }
    document.getElementById("login-error").textContent = "Nama pengguna atau kata sandi tidak sesuai.";
  });
}());
