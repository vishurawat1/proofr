import { NextRequest } from "next/server";
import nodemailer from "nodemailer";
import { INDIAN_FOUNDERS } from "@/data/indian_startups";
import { getActiveSessionUser } from "@/lib/auth";
import { getCustomEntries, logActivity } from "@/lib/db";

interface CustomSmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      mode: "ethereal" | "custom_smtp" | "local_log";
      testRecipientEmail: string;
      founderEmail: string;
      founderName: string;
      startupName: string;
      subject: string;
      textBody: string;
      senderName: string;
      smtp?: CustomSmtpConfig;
    };

    const recipient = (body.testRecipientEmail || "").trim().toLowerCase();
    const founderEmail = (body.founderEmail || "").trim().toLowerCase();

    if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      return Response.json(
        { error: "Please enter a valid personal test email address." },
        { status: 400 }
      );
    }

    const user = await getActiveSessionUser();
    const custom = getCustomEntries(user.id);
    // Hard safety guard: never send to real founders in the database during the assignment
    const isRealFounderAddress = [...INDIAN_FOUNDERS, ...custom.founders].some(
      (f) => f.email.toLowerCase() === recipient
    );
    if (isRealFounderAddress || (founderEmail && recipient === founderEmail)) {
      return Response.json(
        {
          error:
            "Safety guard: test emails can only be sent to your own inbox, never to real founders.",
        },
        { status: 403 }
      );
    }

    const safeSubject = `[TEST SEND -> ${body.founderName} @ ${body.startupName}] ${body.subject}`;
    const headerBanner = `--- WAYPOINT TEST SEND PREVIEW ---\nIntended Recipient: ${body.founderName} (${body.founderEmail}) at ${body.startupName}\nSafety Note: Sent only to your test address (${recipient}).\n---------------------------------\n\n`;

    if (body.mode === "local_log") {
      return Response.json({
        ok: true,
        mode: "local_log",
        deliveredTo: recipient,
        messageId: `local-${Date.now()}`,
        note: "Logged as Test Sent locally (no external SMTP call made).",
      });
    }

    if (body.mode === "custom_smtp") {
      if (!body.smtp?.host || !body.smtp?.user || !body.smtp?.pass) {
        return Response.json(
          { error: "Custom SMTP host, username, and app password are required." },
          { status: 400 }
        );
      }

      const transporter = nodemailer.createTransport({
        host: body.smtp.host,
        port: Number(body.smtp.port) || 587,
        secure: Number(body.smtp.port) === 465,
        auth: {
          user: body.smtp.user,
          pass: body.smtp.pass,
        },
      });

      const info = await transporter.sendMail({
        from: `"${body.senderName || "Waypoint User"}" <${body.smtp.user}>`,
        to: recipient,
        subject: safeSubject,
        text: `${headerBanner}${body.textBody}`,
      });

      return Response.json({
        ok: true,
        mode: "custom_smtp",
        deliveredTo: recipient,
        messageId: info.messageId,
        note: `Test email delivered to ${recipient} via ${body.smtp.host}.`,
      });
    }

    // Default: Ethereal zero-config real SMTP sandbox
    const testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const info = await transporter.sendMail({
      from: `"${body.senderName || "Waypoint Candidate"}" <${testAccount.user}>`,
      to: recipient,
      subject: safeSubject,
      text: `${headerBanner}${body.textBody}`,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;

    logActivity(user.id, {
      type: "send",
      title: `Test email sent via Ethereal`,
      detail: `Previewed draft for ${body.founderName} (${body.startupName}) -> ${recipient}`,
    });

    return Response.json({
      ok: true,
      mode: "ethereal",
      deliveredTo: recipient,
      messageId: info.messageId,
      previewUrl,
      note: "Delivered via Ethereal zero-config SMTP sandbox.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to send test email";
    return Response.json({ error: message }, { status: 500 });
  }
}
