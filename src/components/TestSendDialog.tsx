"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Download, ExternalLink, Mail, ShieldAlert, X } from "lucide-react";

interface TestSendDialogProps {
  open: boolean;
  onClose: () => void;
  defaultRecipientEmail: string;
  senderName: string;
  founderName: string;
  founderEmail: string;
  startupName: string;
  subject: string;
  body: string;
  onSuccessSent: (result: {
    deliveredTo: string;
    previewUrl?: string;
    mode: string;
  }) => void;
}

export function TestSendDialog({
  open,
  onClose,
  defaultRecipientEmail,
  senderName,
  founderName,
  founderEmail,
  startupName,
  subject,
  body,
  onSuccessSent,
}: TestSendDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [recipient, setRecipient] = useState(defaultRecipientEmail);
  const [mode, setMode] = useState<"ethereal" | "custom_smtp" | "local_log">(
    "ethereal"
  );
  const [smtpHost, setSmtpHost] = useState("smtp.gmail.com");
  const [smtpPort, setSmtpPort] = useState("587");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    note: string;
    previewUrl?: string;
    deliveredTo: string;
  } | null>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  function handleDownloadEml() {
    const eml = [
      `To: ${recipient || founderEmail}`,
      `Subject: ${subject}`,
      `Content-Type: text/plain; charset=utf-8`,
      "",
      body,
    ].join("\r\n");
    const blob = new Blob([eml], { type: "message/rfc822" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `waypoint-${startupName.toLowerCase().replace(/\s+/g, "-")}.eml`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSending(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/send-test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          testRecipientEmail: recipient,
          founderEmail,
          founderName,
          startupName,
          subject,
          textBody: body,
          senderName,
          smtp:
            mode === "custom_smtp"
              ? {
                  host: smtpHost,
                  port: Number(smtpPort),
                  user: smtpUser,
                  pass: smtpPass,
                }
              : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send test email.");
      } else {
        setResult({
          note: data.note,
          previewUrl: data.previewUrl,
          deliveredTo: data.deliveredTo,
        });
        onSuccessSent({
          deliveredTo: data.deliveredTo,
          previewUrl: data.previewUrl,
          mode: data.mode,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error while sending.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="test-send-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1
              id="test-send-dialog-title"
              className="text-lg font-bold text-slate-900"
            >
              Send Test Email to Yourself
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Intended draft for <strong>{founderName}</strong> ({startupName} ·{" "}
              <span className="font-mono">{founderEmail}</span>)
            </p>
          </div>
          <button
            type="button"
            aria-label="Close test send dialog"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
          <p>
            <strong>Safety Guardrail:</strong> Real founders are never emailed during
            evaluation. This test send delivers strictly to your test inbox or an
            ephemeral Ethereal SMTP preview.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="test-recipient"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Your test recipient email
            </label>
            <input
              id="test-recipient"
              type="email"
              required
              autoFocus
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="you@gmail.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-slate-700">
              Delivery channel (zero API keys required)
            </legend>
            <div className="grid grid-cols-1 gap-2">
              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
                <input
                  type="radio"
                  name="send-mode"
                  value="ethereal"
                  checked={mode === "ethereal"}
                  onChange={() => setMode("ethereal")}
                  className="mt-0.5"
                />
                <div className="text-xs">
                  <span className="font-semibold text-slate-900 block">
                    Ethereal Zero-Config SMTP Sandbox (Recommended)
                  </span>
                  <span className="text-slate-500">
                    Real SMTP transaction + instant web preview URL of the rendered email.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
                <input
                  type="radio"
                  name="send-mode"
                  value="custom_smtp"
                  checked={mode === "custom_smtp"}
                  onChange={() => setMode("custom_smtp")}
                  className="mt-0.5"
                />
                <div className="text-xs">
                  <span className="font-semibold text-slate-900 block">
                    Your Own SMTP / Gmail App Password (Session-Only)
                  </span>
                  <span className="text-slate-500">
                    Delivers to your actual inbox. Credentials are never stored.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
                <input
                  type="radio"
                  name="send-mode"
                  value="local_log"
                  checked={mode === "local_log"}
                  onChange={() => setMode("local_log")}
                  className="mt-0.5"
                />
                <div className="text-xs">
                  <span className="font-semibold text-slate-900 block">
                    Offline Log Only (Record in Outreach Tracker)
                  </span>
                  <span className="text-slate-500">
                    Marks as Test Sent without making an outbound SMTP connection.
                  </span>
                </div>
              </label>
            </div>
          </fieldset>

          {mode === "custom_smtp" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div>
                <label
                  htmlFor="smtp-host"
                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                >
                  SMTP Host
                </label>
                <input
                  id="smtp-host"
                  type="text"
                  required
                  value={smtpHost}
                  onChange={(e) => setSmtpHost(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="smtp-port"
                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                >
                  Port
                </label>
                <input
                  id="smtp-port"
                  type="text"
                  inputMode="numeric"
                  required
                  value={smtpPort}
                  onChange={(e) => setSmtpPort(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="smtp-user"
                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                >
                  SMTP Username
                </label>
                <input
                  id="smtp-user"
                  type="email"
                  required
                  value={smtpUser}
                  onChange={(e) => setSmtpUser(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="smtp-pass"
                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                >
                  App Password
                </label>
                <input
                  id="smtp-pass"
                  type="password"
                  required
                  value={smtpPass}
                  onChange={(e) => setSmtpPass(e.target.value)}
                  placeholder="16-char app password"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          )}

          {error && (
            <p
              className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700"
              role="alert"
            >
              {error}
            </p>
          )}

          {result && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 space-y-2 text-xs text-emerald-900">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Test send completed ({result.deliveredTo})</span>
              </div>
              <p className="text-emerald-800">{result.note}</p>
              {result.previewUrl && (
                <a
                  href={result.previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
                >
                  Open Live Ethereal Email Preview
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleDownloadEml}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download .eml
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={isSending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                {isSending ? "Sending..." : "Send Test Email"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </dialog>
  );
}
