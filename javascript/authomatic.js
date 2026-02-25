// ==== CHANGED: safer logger ====
log = function() {
  if (!globalOptions.logging) return;
  if (typeof console !== "undefined" && console && console.log) {
    console.log.apply(console, ['Authomatic:'].concat([].slice.call(arguments)));
  }
};

// ==== CHANGED: added timeout + onError ====
globalOptions = {
  logging: true,
  popupWidth: 800,
  popupHeight: 600,
  timeout: 15000,
  popupLinkSelector: 'a.authomatic',
  popupFormSelector: 'form.authomatic',
  popupFormValidator: function($form) { return true; },
  backend: null,
  forceBackend: false,
  substitute: {},
  params: {},
  headers: {},
  body: '',
  jsonpCallbackPrefix: 'authomaticJsonpCallback',
  onPopupInvalid: null,
  onPopupOpen: null,
  onLoginComplete: null,
  onBackendStart: null,
  onBackendComplete: null,
  onAccessSuccess: null,
  onAccessComplete: null,
  onError: null
};

// ==== CHANGED: popup blocker detection ====
openWindow = function(url) {
  var width = globalOptions.popupWidth;
  var height = globalOptions.popupHeight;
  var top = (screen.height / 2) - (height / 2);
  var left = (screen.width / 2) - (width / 2);
  var settings = "width=" + width + ",height=" + height + ",top=" + top + ",left=" + left;

  var win = window.open(url, '_blank', settings);

  if (!win) {
    log('Popup blocked by browser.');
    if (typeof globalOptions.onPopupInvalid === "function") {
      globalOptions.onPopupInvalid(null);
    }
  }

  return win;
};

// ==== CHANGED: safer query parsing ====
parseQueryString = function(queryString) {
  var result = {};
  queryString.split('&').forEach(function(item) {
    var parts = item.split('=');
    var k = parts[0];
    var v = decodeURIComponent(parts[1] || '');
    if (result.hasOwnProperty(k)) {
      if (Array.isArray(result[k])) result[k].push(v);
      else result[k] = [result[k], v];
    } else result[k] = v;
  });
  return result;
};

// ==== CHANGED: Promise-based access ====
Authomatic.prototype.access = function(credentials, url, options) {
  if (options == null) options = {};

  return new Promise((resolve, reject) => {

    var localEvents = {
      onAccessSuccess: resolve,
      onAccessComplete: function(jqXHR, textStatus) {
        if (textStatus !== 'success') reject(jqXHR);
      }
    };

    var updatedOptions = {};
    $.extend(updatedOptions, globalOptions, localEvents, options);

    url = format(url, updatedOptions.substitute);

    var Provider = updatedOptions.forceBackend
      ? BaseProvider
      : getProviderClass(credentials);

    var provider = new Provider(options.backend, credentials, url, updatedOptions);
    provider.access();
  });
};

// ==== CHANGED: fixed bug + timeout + error handler ====
BaseProvider.prototype.contactBackend = function(callback) {

  if (this.jsonpRequest && this.options.method !== 'GET') {
    this.backendRequestType = 'fetch';
  }

  var data = {
    type: this.backendRequestType,
    credentials: this.credentials,
    url: this.url,
    method: this.options.method,
    body: this.options.body,
    params: JSON.stringify(this.params),
    headers: JSON.stringify(this.options.headers)
  };

  return $.get(this.options.backend, data, callback);
};

// ==== CHANGED: timeout + global error callback ====
BaseProvider.prototype.contactProvider = function(requestElements) {

  var _this = this;

  var options = {
    type: requestElements.method,
    data: requestElements.params,
    headers: requestElements.headers,
    timeout: this.options.timeout,

    complete: [
      function(jqXHR, textStatus) {
        log('Request complete.', textStatus, jqXHR);
      },
      globalOptions.onAccessComplete,
      this.options.onAccessComplete
    ],

    success: [
      function(data) { log('Request successful.', data); },
      globalOptions.onAccessSuccess,
      this.options.onAccessSuccess
    ],

    error: function(jqXHR, textStatus, errorThrown) {
      log('Request error', textStatus, errorThrown);

      if (typeof globalOptions.onError === "function") {
        globalOptions.onError(jqXHR, textStatus, errorThrown);
      }

      if (jqXHR.state() === 'rejected') {
        if (_this.options.method === 'GET') {
          _this.jsonpRequest = true;
        } else {
          _this.backendRequestType = 'fetch';
        }
        return _this.access();
      }
    }
  };

  return $.ajax(requestElements.url, options);
};