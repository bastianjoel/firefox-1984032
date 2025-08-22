self.addEventListener("install", function(e) {
  console.log("Install:", e);
});

self.addEventListener("activate", function(e) {
  console.log("Activate", e);
});

self.addEventListener('fetch', function(event) {
  console.log(event);
  return null;
});
