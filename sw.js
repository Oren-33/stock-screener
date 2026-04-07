var CACHE_NAME = "a-share-screener-v4";
var ASSETS = [
	"./",
	"./index.html",
	"./manifest.json",
	"./icon-192.png",
	"./icon-512.png"
];

self.addEventListener("install", function(e) {
	e.waitUntil(
		caches.open(CACHE_NAME).then(function(cache) {
			return cache.addAll(ASSETS);
		})
	);
	self.skipWaiting();
});

self.addEventListener("activate", function(e) {
	e.waitUntil(
		caches.keys().then(function(keys) {
			return Promise.all(
				keys.filter(function(k) { return k !== CACHE_NAME; })
					.map(function(k) { return caches.delete(k); })
			);
		})
	);
	self.clients.claim();
});

self.addEventListener("fetch", function(e) {
	var req = e.request;
	if (req.method !== "GET") return;

	var url = new URL(req.url);
	var isApi = url.hostname.indexOf("eastmoney") !== -1;
	if (isApi) return;

	e.respondWith(
		caches.match(req).then(function(cached) {
			var fetchPromise = fetch(req).then(function(resp) {
				if (resp && resp.status === 200) {
					var clone = resp.clone();
					caches.open(CACHE_NAME).then(function(cache) {
						cache.put(req, clone);
					});
				}
				return resp;
			}).catch(function() {
				return cached;
			});
			return cached || fetchPromise;
		})
	);
});
