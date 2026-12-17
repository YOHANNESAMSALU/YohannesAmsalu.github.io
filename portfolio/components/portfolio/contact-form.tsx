"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "success">("idle");
  const [error, setError] = useState("");
  const successRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state === "success") successRef.current?.focus(); }, [state]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget;
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setState("success");
      form.reset();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
      setState("idle");
    }
  }
  if (state === "success")
    return (
      <div ref={successRef} tabIndex={-1} className="contact-success" role="status">
        <CheckCircle2 size={44} />
        <h2>Message received.</h2>
        <p>
          Thanks for reaching out. Your message is in my inbox, and I’ll be in
          touch at the email you provided.
        </p>
        <button className="button button-dark" onClick={() => setState("idle")}>
          Send another message <ArrowUpRight size={17} />
        </button>
      </div>
    );
  return (
    <form className="contact-form" onSubmit={submit} aria-busy={state === "sending"}>
      <div className="form-row">
        <label>
          Your name
          <input
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            placeholder="What should I call you?"
          />
        </label>
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={200}
            placeholder="you@example.com"
          />
        </label>
      </div>
      <label>
        What can I help you with?
        <select name="service">
          <option value="">Select a topic (optional)</option>
          <option>Web application</option>
          <option>Ecommerce</option>
          <option>Admin CMS & dashboards</option>
          <option>API & database development</option>
          <option>Collaboration or opportunity</option>
          <option>Something else</option>
        </select>
      </label>
      <label>
        Tell me about it
        <textarea
          name="message"
          required
          minLength={20}
          maxLength={5000}
          rows={6}
          placeholder="A little about your idea, what you need, and your timeline…"
        />
      </label>
      <div className="honeypot" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-submit">
        <p>
          Your details are only used to respond
          <br />
          to your inquiry.
        </p>
        <button className="button button-dark" disabled={state === "sending"}>
          {state === "sending" ? (
            <>
              <Loader2 className="spin" size={17} /> Sending…
            </>
          ) : (
            <>
              Send message <ArrowUpRight size={17} />
            </>
          )}
        </button>
      </div>
    </form>
  );
}

