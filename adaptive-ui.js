(function () {
  var nav = window.navigator || {};
  var ua = nav.userAgent || "";
  var memory = typeof nav.deviceMemory === "number" ? nav.deviceMemory : 0;
  var cores = typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : 0;
  var connection = nav.connection || nav.mozConnection || nav.webkitConnection || {};
  var android = ua.match(/Android\s([0-9.]+)/i);
  var androidVersion = android ? parseFloat(android[1]) : 99;
  var oldAndroid = !!android && androidVersion <= 5.1;
  var legacyAndroid = !!android && androidVersion < 3;
  var lowPower = memory > 0 && memory <= 2;
  if (cores > 0 && cores <= 2) lowPower = true;
  if (connection.saveData || /slow-2g|2g/.test(connection.effectiveType || "")) lowPower = true;
  if (oldAndroid) lowPower = true;
  if (!memory && !cores && /Android 5\./i.test(ua)) lowPower = true;
  var root = document.documentElement;
  function addClass(el, name) {
    if (!el) return;
    if (el.classList) el.classList.add(name);
    else if ((" " + el.className + " ").indexOf(" " + name + " ") < 0) el.className += " " + name;
  }
  if (root) {
    addClass(root, lowPower ? "low-power-device" : "enhanced-device");
    if (legacyAndroid) addClass(root, "legacy-android");
    root.setAttribute("data-device-tier", legacyAndroid ? "legacy" : (lowPower ? "lite" : "enhanced"));
  }
  function addImageFallback(img) {
    if (!img || img.getAttribute("data-fallback-ready")) return;
    img.setAttribute("data-fallback-ready", "1");
    img.onerror = function () {
      if (img.getAttribute("data-fallback-shown")) return;
      img.setAttribute("data-fallback-shown", "1");
      img.style.display = "none";
      var fallback = document.createElement("div");
      fallback.className = "image-unavailable";
      fallback.appendChild(document.createTextNode("🦜 " + (img.getAttribute("alt") || "Изображение временно недоступно")));
      if (img.parentNode) img.parentNode.insertBefore(fallback, img.nextSibling);
    };
  }
  function prepareImages() {
    var images = document.getElementsByTagName("img");
    for (var i = 0; i < images.length; i++) { if (legacyAndroid) images[i].removeAttribute("loading"); addImageFallback(images[i]); if (images[i].complete && typeof images[i].naturalWidth === "number" && images[i].naturalWidth === 0) images[i].onerror(); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", prepareImages);
  else prepareImages();
})();