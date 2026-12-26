(function () {
  var nav = window.navigator || {};
  var ua = nav.userAgent || "";
  var memory = typeof nav.deviceMemory === "number" ? nav.deviceMemory : 0;
  var cores = typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : 0;
  var connection = nav.connection || nav.mozConnection || nav.webkitConnection || {};
  var android = ua.match(/Android\\s([0-9.]+)/i);
  var oldAndroid = android && parseFloat(android[1]) <= 5.1;
  var lowPower = memory > 0 && memory <= 2;
  if (cores > 0 && cores <= 2) lowPower = true;
  if (connection.saveData || /slow-2g|2g/.test(connection.effectiveType || "")) lowPower = true;
  if (oldAndroid) lowPower = true;
  if (!memory && !cores && /Android 5\\./i.test(ua)) lowPower = true;
  var root = document.documentElement;
  if (root) {
    root.className += lowPower ? " low-power-device" : " enhanced-device";
    root.setAttribute("data-device-tier", lowPower ? "lite" : "enhanced");
  }
})();