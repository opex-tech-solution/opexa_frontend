"use client";

import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function EdgeErrorScreen() {
  const router = useRouter();
  const retry = () => window.location.reload();
  return <main className="edge-error-page">
    <img src="/images/opexa-wordmark.svg" alt="OpexA" className="edge-error-logo"/>
    <Card className="edge-error-card">
      <img className="edge-error-art-image" src="/artwork/offline-save-art.png" alt=""/>
      <h1>We couldn’t open your saved progress</h1>
      <p>Something went wrong reading your progress on this device. Try again first. If it still won’t open, you can start fresh and log in again.</p>
      <div className="edge-error-actions"><Button className="edge-primary" onClick={retry}><RotateCcw/>Try again</Button><Button variant="secondary" onClick={()=>router.push("/login")}>Start fresh</Button></div>
    </Card>
  </main>;
}

export function EdgeFailureCard({ kind, onRetry, onDismiss }: { kind: "offline" | "load"; onRetry: () => void; onDismiss: () => void }) {
  const offline = kind === "offline";
  return <div className="edge-modal-scrim" role="presentation">
    <Card className="edge-modal-card" role="dialog" aria-modal="true" aria-labelledby="edge-modal-title">
      <img className="edge-error-art-image" src={offline?"/artwork/offline-dialog-art.png":"/artwork/map-load-error-art.png"} alt=""/>
      <h2 id="edge-modal-title">{offline?"You’re offline":"This screen didn’t load"}</h2>
      <p>{offline?"Changing your password needs the internet. Connect to data or Wi-Fi, then try again. Everything else in OpexA still works and is saved on this device.":"Your progress is safe on this device. Try again, or go back to Today."}</p>
      <div className="edge-error-actions"><Button className="edge-primary" onClick={onRetry}>Try again</Button><Button variant="secondary" onClick={onDismiss}>{offline?"Not now":"Go to Today"}</Button></div>
    </Card>
  </div>;
}
