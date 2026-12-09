/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "402b66900e731ca748771b6fc5e7a068"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "a256cef8aa76fa2b2db20a259048c619"
  }, {
    "url": "pwa-512x512.png",
    "revision": "42c16994de6397fe63dbd2e5d65534a8"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7ea729ffd5262c414fefc5587c12f917"
  }, {
    "url": "index.html",
    "revision": "1e7b08b2f29ea48a0e087a2920b05b4a"
  }, {
    "url": "icon.svg",
    "revision": "54c9aed927a293d61e64e065dea89b8d"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "e600f01f9a2a3b6ac6ade426612b84b1"
  }, {
    "url": "404.html",
    "revision": "1e7b08b2f29ea48a0e087a2920b05b4a"
  }, {
    "url": "src/assets/images/hero_smartboard_classroom_1796797700184.jpg",
    "revision": "4d7c34a3fc83b31b25f23ebd2c7a8bab"
  }, {
    "url": "assets/index-BkaTV0dE.js",
    "revision": null
  }, {
    "url": "assets/index-BiOZ3C7B.css",
    "revision": null
  }, {
    "url": "assets/hero_smartboard_classroom_1796797700184-DqT3DtUc.jpg",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "e600f01f9a2a3b6ac6ade426612b84b1"
  }, {
    "url": "icon.svg",
    "revision": "54c9aed927a293d61e64e065dea89b8d"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7ea729ffd5262c414fefc5587c12f917"
  }, {
    "url": "pwa-512x512.png",
    "revision": "42c16994de6397fe63dbd2e5d65534a8"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "a256cef8aa76fa2b2db20a259048c619"
  }, {
    "url": "manifest.webmanifest",
    "revision": "8f18960aa99321546854236fe6729ff1"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
