// openomsi.org/app: phones and tablets go straight to their store, the page asks everyone else.
(function () {
  var to = document.currentScript.dataset;
  var ua = navigator.userAgent || "";
  // an iPad says it is a Mac, but no Mac has a touch screen
  var ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  var url = ios ? to.ios : /Android/i.test(ua) ? to.android : "";
  if (url) location.replace(url);
})();
