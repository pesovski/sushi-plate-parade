// Messaging only: no app-shell caching, navigation interception or offline mode.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const tag = event.notification.tag || "";
  const fcm = (event.notification.data && event.notification.data.FCM_MSG) || {};
  const orderId = (fcm.data && fcm.data.orderId) || (tag.startsWith("order-accepted-") ? tag.slice(15) : "");
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const page = windows.find((client) => new URL(client.url).origin === self.location.origin);
    if (page) {
      page.postMessage({ type: "order-accepted", orderId });
      await page.focus();
    } else {
      await self.clients.openWindow(orderId ? `/?order-accepted=${encodeURIComponent(orderId)}` : "/");
    }
  })());
});
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");
firebase.initializeApp(Object.fromEntries(new URL(self.location).searchParams));
firebase.messaging();
