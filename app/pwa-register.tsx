"use client";
import { useEffect } from "react";
import { getToken, Role } from "@/lib/api-client";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return new Uint8Array([...rawData].map((c) => c.charCodeAt(0)));
}

export async function subscribeToPush(role: Role) {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
  const token = getToken(role);
  if (!token) return;

  try {
    const reg = await navigator.serviceWorker.ready;
    const { publicKey } = await fetch("/api/push/vapid-key").then((r) => r.json());
    if (!publicKey) return;

    const existing = await reg.pushManager.getSubscription();
    const sub = existing ?? await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });

    await fetch("/api/push/subscribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(sub.toJSON()),
    });
  } catch {}
}

export default function PWARegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      // Push aboneliği her panelin kendi layout'u tarafından kendi rolüyle yapılır
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
