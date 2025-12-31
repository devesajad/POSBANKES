const CACHE_NAME = 'rafidain-pos-v1';
const ASSETS = [
    'index.html',
    'style.css',
    'script.js',
    'manifest.json'
];
    
// تثبيت ملفات النظام في ذاكرة التخزين المؤقت
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS);
        })
    );
});

// استرجاع الملفات من الذاكرة عند انقطاع الإنترنت
self.addEventListener('fetch', (e) => {
    e.respondWith(
        caches.match(e.request).then((response) => {
            return response || fetch(e.request);
        })
    );
});