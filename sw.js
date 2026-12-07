var V='jikanline-v2';
var CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./firebase-config.js'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  var u=new URL(e.request.url);
  var same=u.origin===location.origin;
  var lib=u.hostname==='www.gstatic.com'&&u.pathname.indexOf('/firebasejs/')===0;
  var font=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
  if(!(same||lib||font)) return;
  if(lib||font){
    e.respondWith(caches.match(e.request).then(function(r){
      return r||fetch(e.request).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put(e.request,cp)});return res});
    }));
    return;
  }
  e.respondWith(fetch(e.request).then(function(res){
    var cp=res.clone();caches.open(V).then(function(c){c.put(e.request,cp)});return res;
  }).catch(function(){
    return caches.match(e.request).then(function(r){return r||caches.match('./index.html')});
  }));
});
