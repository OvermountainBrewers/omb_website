"use client";

/**
 * The contact form. Messages go to POST /api/contact, which sends them to the
 * club's email through Resend.
 * - Native validation: every field is required, and the email must be one.
 * - Bot protection: a hidden "website" field. A bot fills it in, is told its
 *   message was sent, and nothing is sent.
 * - Sending, success (which replaces the form and takes focus, so a screen
 *   reader hears it) and failure (with the club's email address to fall back
 *   on).
 */
import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import * as Label from "@radix-ui/react-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CLUB_EMAIL } from "@/lib/contact";

type Status = "idle" | "sending" | "sent" | "failed";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    // A filled honeypot is a bot: pretend it worked (api/contact also refuses).
    if (formData.get("website")) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        body: formData,
      });
      setStatus(response.ok ? "sent" : "failed");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  };

  if (status === "sent") return <Sent />;

  const sending = status === "sending";
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Name" name="name" autoComplete="name" />
        <Field label="Email" name="email" type="email" autoComplete="email" />
      </div>
      <div className="grid gap-2">
        <Label.Root htmlFor="message" className="text-sm font-medium">
          Message
        </Label.Root>
        <Textarea id="message" name="message" required rows={6} />
      </div>

      {/* The honeypot: hidden from people and from assistive technology. */}
      <div className="hidden" aria-hidden="true">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {status === "failed" && (
        <p
          role="alert"
          className="border-l-2 border-destructive pl-4 text-foreground"
        >
          Sorry, your message didn&apos;t send. Please try again, or email us at{" "}
          <a
            href={`mailto:${CLUB_EMAIL}`}
            className="font-medium underline decoration-primary underline-offset-4"
          >
            {CLUB_EMAIL}
          </a>
          .
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={sending}
        className="w-full sm:w-auto"
      >
        {sending ? (
          "Sending…"
        ) : (
          <>
            Send message <Send aria-hidden="true" className="size-4" />
          </>
        )}
      </Button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <div className="grid gap-2">
      <Label.Root htmlFor={name} className="text-sm font-medium">
        {label}
      </Label.Root>
      <Input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
      />
    </div>
  );
}

/** Replaces the form once the message is sent, and takes focus. */
function Sent() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="status"
      className="border-l-2 border-primary py-2 pl-6"
    >
      <p className="font-display text-3xl font-bold leading-tight text-foreground md:text-4xl">
        Thanks. Your message is on its way.
      </p>
      <p className="mt-3 text-lg text-muted-foreground">
        We&apos;ll get back to you as soon as we can.
      </p>
    </div>
  );
}
