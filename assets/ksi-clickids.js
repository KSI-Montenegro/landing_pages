/* KSI Google click ids (gclid, gbraid, wbraid).
 * Reads them from the page address, before or after the # (ad links often
 * end in #en or #me, e.g. /?gclid=X#en or /#en?gclid=X), and keeps them for
 * 90 days in a first-party cookie (_ksi_clk) shared by tour. and upis.
 * ksi-montenegro.com. A new ad click replaces the old one.
 * The same file lives in the landing_pages and upis-ksi repos; keep them equal.
 *   window.KSIClickIds.get()    -> { gclid?, gbraid?, wbraid? }
 *   window.KSIClickIds.params   -> every query parameter on this page address
 */
(function () {
  var KEYS = ['gclid', 'gbraid', 'wbraid'];
  var COOKIE = '_ksi_clk';
  var DAYS = 90;

  function urlParams() {
    var out = {};
    var bags = [location.search.slice(1)];
    var h = location.hash || '';
    var q = h.indexOf('?');
    if (q >= 0) bags.push(h.slice(q + 1));
    else if (h.indexOf('=') >= 0) bags.push(h.slice(1));
    bags.forEach(function (s) {
      if (!s) return;
      try {
        new URLSearchParams(s).forEach(function (v, k) { if (v && !out[k]) out[k] = v; });
      } catch (e) {}
    });
    return out;
  }

  function readCookie() {
    var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]*)'));
    if (!m) return {};
    try {
      var o = JSON.parse(decodeURIComponent(m[1]));
      if (!o || !o.t || Date.now() - o.t > DAYS * 864e5) return {};
      return o;
    } catch (e) { return {}; }
  }

  function writeCookie(o) {
    var domain = /(^|\.)ksi-montenegro\.com$/.test(location.hostname) ? '; domain=.ksi-montenegro.com' : '';
    var secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = COOKIE + '=' + encodeURIComponent(JSON.stringify(o)) +
      '; max-age=' + DAYS * 86400 + '; path=/; SameSite=Lax' + secure + domain;
  }

  var params = urlParams();
  var stored = readCookie();
  var fresh = KEYS.filter(function (k) { return params[k]; });
  if (fresh.length) {
    stored = { t: Date.now() };
    fresh.forEach(function (k) { stored[k] = String(params[k]).slice(0, 300); });
    writeCookie(stored);
  }

  window.KSIClickIds = {
    params: params,
    get: function () {
      var o = {};
      KEYS.forEach(function (k) { if (stored[k]) o[k] = stored[k]; });
      return o;
    }
  };
})();
