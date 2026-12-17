"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Folder,
  Inbox,
  LayoutDashboard,
  LogOut,
  Plus,
  Save,
  Settings,
  Trash2,
  User,
  X,
} from "lucide-react";
import type { Inquiry, PortfolioContent, Project } from "@/lib/schema";
import { InquiryNotifications, disableInquiryPush } from "./inquiry-notifications";
import { ThemeToggle } from "@/components/theme-toggle";

type Tab = "Overview" | "Projects" | "Profile" | "Toolkit & services" | "Inbox";
function Field({
  label,
  value,
  onChange,
  multiline = false,
  type = "text",
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  type?: string;
  hint?: string;
}) {
  return (
    <label>
      {label}
      {multiline ? (
        <textarea
          value={value}
          rows={4}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {hint && <small className="field-hint">{hint}</small>}
    </label>
  );
}
function ListField({
  label,
  values,
  onChange,
  hint,
}: {
  label: string;
  values: string[];
  onChange: (value: string[]) => void;
  hint?: string;
}) {
  const [text, setText] = useState(values.join("\n"));
  useEffect(() => {
    if (
      text
        .split("\n")
        .map((v) => v.trim())
        .filter(Boolean)
        .join("\n") !== values.join("\n")
    )
      setText(values.join("\n"));
  }, [values, text]);
  return (
    <Field
      label={label}
      value={text}
      multiline
      hint={hint || "One item per line."}
      onChange={(value) => {
        setText(value);
        onChange(
          value
            .split("\n")
            .map((v) => v.trim())
            .filter(Boolean),
        );
      }}
    />
  );
}
export function Dashboard({
  initial,
  initialRevision,
  initialMessages,
  portfolioUrl,
}: {
  initial: PortfolioContent;
  initialRevision: number;
  initialMessages: Inquiry[];
  portfolioUrl: string;
}) {
  const router = useRouter();
  const [content, setContent] = useState(initial);
  const [revision, setRevision] = useState(initialRevision);
  const [messages, setMessages] = useState(initialMessages);
  const [tab, setTab] = useState<Tab>("Overview");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [inboxFilter, setInboxFilter] = useState("active");
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tab") === "inbox") setTab("Inbox");
    function onNotification(event: MessageEvent) {
      if (event.data?.type === "STUDIO_OPEN_INBOX") setTab("Inbox");
    }
    navigator.serviceWorker?.addEventListener("message", onNotification);
    return () => navigator.serviceWorker?.removeEventListener("message", onNotification);
  }, []);
  useEffect(() => {
    function beforeUnload(e: BeforeUnloadEvent) {
      if (dirty) e.preventDefault();
    }
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [dirty]);
  function update(next: PortfolioContent) {
    setContent(next);
    setDirty(true);
    setNotice("");
    setError("");
  }
  function profile(key: keyof PortfolioContent["profile"], value: string) {
    update({ ...content, profile: { ...content.profile, [key]: value } });
  }
  function project(id: string, patch: Partial<Project>) {
    update({
      ...content,
      projects: content.projects.map((p) =>
        p.id === id ? { ...p, ...patch } : p,
      ),
    });
  }
  async function save() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, revision }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setRevision(data.revision);
      setDirty(false);
      setNotice("Saved. Your portfolio is up to date.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }
  async function uploadProjectImage(projectId: string, file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setError("Choose an image smaller than 5 MB.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      for (const byte of bytes) binary += String.fromCharCode(byte);
      const response = await fetch("/api/uploads/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: btoa(binary), mimeType: file.type }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      const next = {
        ...content,
        projects: content.projects.map((item) =>
          item.id === projectId ? { ...item, image: result.url } : item,
        ),
      };
      update(next);
      const saved = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: next, revision }),
      });
      const saveResult = await saved.json();
      if (!saved.ok)
        throw new Error(
          `${saveResult.error} The image URL remains in the editor; save it after fixing the form.`,
        );
      setRevision(saveResult.revision);
      setDirty(false);
      setNotice("Image uploaded and project saved.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to upload image.");
    } finally {
      setUploading(false);
    }
  }
  async function logout() {
    if (dirty && !window.confirm("Leave without saving your changes?")) return;
    try {
      // Disabling this device does not disable other subscribed devices.
      await disableInquiryPush().catch(() => {});
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Unable to sign out. Try again.");
      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign out.");
    }
  }
  function addProject() {
    const id = crypto.randomUUID();
    update({
      ...content,
      projects: [
        ...content.projects,
        {
          id,
          slug: `new-project-${id.slice(0, 8)}`,
          title: "Untitled project",
          category: "Web application",
          summary: "",
          description: "",
          challenge: "",
          solution: "",
          technologies: ["Next.js"],
          features: [],
          image: "",
          liveUrl: "",
          githubUrl: "",
          accent: "green",
          featured: false,
          published: false,
        },
      ],
    });
    setEditing(id);
  }
  function move(index: number, direction: number) {
    const projects = [...content.projects];
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    [projects[index], projects[target]] = [projects[target], projects[index]];
    update({ ...content, projects });
  }
  async function messageStatus(id: string, status: Inquiry["status"]) {
    setError("");
    try {
      const response = await fetch(`/api/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setMessages((old) =>
        old.map((m) => (m.id === id ? { ...m, status } : m)),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update message.",
      );
    }
  }
  const tabs = [
    { label: "Overview" as Tab, icon: LayoutDashboard },
    { label: "Projects" as Tab, icon: Folder },
    { label: "Profile" as Tab, icon: User },
    { label: "Toolkit & services" as Tab, icon: Settings },
    { label: "Inbox" as Tab, icon: Inbox },
  ];
  const activeProject = content.projects.find((p) => p.id === editing);
  return (
    <div className="dashboard">
      <aside className="admin-sidebar">
        <Link className="brand" href={portfolioUrl} target="_blank">
          <span className="brand-mark">
            y<span>.</span>
          </span>
          <span>
            Portfolio<small>YOUR CREATIVE STUDIO</small>
          </span>
        </Link>
        <nav aria-label="Admin navigation">
          {tabs.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={tab === label ? "selected" : ""}
              onClick={() => {
                setTab(label);
                setEditing(null);
              }}
            >
              <Icon size={18} />
              {label}
              {label === "Inbox" && (
                <b>{messages.filter((m) => m.status === "new").length}</b>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <a href={portfolioUrl} target="_blank" rel="noopener noreferrer">
            View portfolio <ArrowUpRight size={16} />
          </a>
          <button onClick={logout}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-header">
          <div>
            <span className="eyebrow">MAKE IT YOURS</span>
            <h1>{tab}</h1>
          </div>
          <div>
            <span className={`save-state ${dirty ? "unsaved" : ""}`}>
              {dirty ? "Unsaved changes" : "All changes saved"}
            </span>
            <ThemeToggle />
            <button
              className="button button-dark"
              onClick={save}
              disabled={!dirty || busy}
            >
              <Save size={16} />
              {busy ? "Saving…" : "Save changes"}
            </button>
          </div>
        </header>
        <InquiryNotifications setMessages={setMessages} visible={tab === "Overview" || tab === "Inbox"} />
        {notice && (
          <p className="notice success" role="status">
            <Check size={17} />
            {notice}
          </p>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <fieldset className="editor-fieldset" disabled={busy}>
          {tab === "Overview" && (
            <>
              <div className="admin-welcome">
                <span className="eyebrow">
                  WELCOME TO YOUR CORNER OF THE WEB
                </span>
                <h2>Keep your story moving.</h2>
                <p>
                  Your projects, your voice, your next opportunity.
                  <br />
                  Everything you need to keep your portfolio fresh.
                </p>
                <button
                  className="button button-dark"
                  onClick={() => setTab("Projects")}
                >
                  Manage your work <ArrowUpRight size={17} />
                </button>
                <span aria-hidden="true">✳</span>
              </div>
              <div className="admin-stats">
                <div>
                  <Folder />
                  <strong>{content.projects.length}</strong>
                  <span>Total projects</span>
                </div>
                <div>
                  <ArrowUpRight />
                  <strong>
                    {content.projects.filter((p) => p.published).length}
                  </strong>
                  <span>Published projects</span>
                </div>
                <div>
                  <Inbox />
                  <strong>
                    {messages.filter((m) => m.status === "new").length}
                  </strong>
                  <span>Unread messages</span>
                </div>
              </div>
              {(!content.profile.telegram ||
                !content.profile.whatsapp ||
                !content.profile.email) && (
                <div className="notice">
                  <h3>Complete your contact details</h3>
                  <p>
                    Add your Telegram username, WhatsApp number, and public
                    email in Profile to enable your direct contact links.
                  </p>
                  <button
                    className="text-link"
                    onClick={() => setTab("Profile")}
                  >
                    Edit profile <ArrowUpRight size={16} />
                  </button>
                </div>
              )}
              <div className="admin-panel">
                <h3>Ready for your next project</h3>
                <p>
                  Create a project as a draft, add its story and technologies,
                  then turn on Published and save. Feature it to show it on the
                  home page.
                </p>
              </div>
            </>
          )}
          {tab === "Projects" && (
            <>
              <div className="admin-section-title">
                <p>
                  Add projects, choose featured work, and arrange your
                  portfolio.
                </p>
                <button className="button button-outline" onClick={addProject}>
                  <Plus size={16} /> Add project
                </button>
              </div>
              {activeProject ? (
                <div className="admin-panel project-editor">
                  <div className="admin-section-title">
                    <h2>{activeProject.title}</h2>
                    <button
                      className="icon-button"
                      aria-label="Close project editor"
                      onClick={() => setEditing(null)}
                    >
                      <X />
                    </button>
                  </div>
                  <div className="form-row">
                    <Field
                      label="Project title"
                      value={activeProject.title}
                      onChange={(title) => project(activeProject.id, { title })}
                    />
                    <Field
                      label="URL slug"
                      value={activeProject.slug}
                      onChange={(slug) => project(activeProject.id, { slug })}
                      hint="Changing this changes the public project URL."
                    />
                  </div>
                  <div className="form-row">
                    <Field
                      label="Category"
                      value={activeProject.category}
                      onChange={(category) =>
                        project(activeProject.id, { category })
                      }
                    />
                    <label>
                      Card color
                      <select
                        value={activeProject.accent}
                        onChange={(e) =>
                          project(activeProject.id, {
                            accent: e.target.value as Project["accent"],
                          })
                        }
                      >
                        <option value="green">Sage green</option>
                        <option value="sand">Warm sand</option>
                        <option value="blue">Soft blue</option>
                      </select>
                    </label>
                  </div>
                  <Field
                    label="Short summary"
                    value={activeProject.summary}
                    multiline
                    onChange={(summary) =>
                      project(activeProject.id, { summary })
                    }
                  />
                  <Field
                    label="Project overview"
                    value={activeProject.description}
                    multiline
                    onChange={(description) =>
                      project(activeProject.id, { description })
                    }
                  />
                  <div className="form-row">
                    <Field
                      label="The challenge"
                      value={activeProject.challenge}
                      multiline
                      onChange={(challenge) =>
                        project(activeProject.id, { challenge })
                      }
                    />
                    <Field
                      label="The approach"
                      value={activeProject.solution}
                      multiline
                      onChange={(solution) =>
                        project(activeProject.id, { solution })
                      }
                    />
                  </div>
                  <div className="form-row">
                    <ListField
                      key={`${activeProject.id}-tech`}
                      label="Technologies"
                      values={activeProject.technologies}
                      onChange={(technologies) =>
                        project(activeProject.id, { technologies })
                      }
                    />
                    <ListField
                      key={`${activeProject.id}-features`}
                      label="Features"
                      values={activeProject.features}
                      onChange={(features) =>
                        project(activeProject.id, { features })
                      }
                    />
                  </div>
                  <Field
                    label="Image URL or public path"
                    value={activeProject.image}
                    onChange={(image) => project(activeProject.id, { image })}
                    hint="Use a hosted image URL or a file in public, e.g. /projects/my-project.webp. An illustration is used if the image is unavailable."
                  />
                  <label>
                    Upload project image
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      disabled={uploading || busy}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file)
                          void uploadProjectImage(activeProject.id, file);
                        event.target.value = "";
                      }}
                    />
                    <small className="field-hint">
                      {uploading
                        ? "Uploading and saving…"
                        : "JPEG, PNG, WebP, or GIF; maximum 5 MB."}
                    </small>
                  </label>
                  <div className="form-row">
                    <Field
                      label="Live website URL"
                      value={activeProject.liveUrl}
                      onChange={(liveUrl) =>
                        project(activeProject.id, { liveUrl })
                      }
                    />
                    <Field
                      label="GitHub repository URL (optional)"
                      value={activeProject.githubUrl}
                      onChange={(githubUrl) =>
                        project(activeProject.id, { githubUrl })
                      }
                    />
                  </div>
                  <div className="checkbox-row">
                    <label>
                      <input
                        type="checkbox"
                        checked={activeProject.published}
                        onChange={(e) =>
                          project(activeProject.id, {
                            published: e.target.checked,
                          })
                        }
                      />{" "}
                      Published
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={activeProject.featured}
                        onChange={(e) =>
                          project(activeProject.id, {
                            featured: e.target.checked,
                          })
                        }
                      />{" "}
                      Featured on home page
                    </label>
                  </div>
                  <p className="field-hint">
                    Use Save changes above to persist this project. Published
                    projects become visible immediately after saving.
                  </p>
                </div>
              ) : (
                <div className="project-admin-list">
                  {content.projects.map((p, index) => (
                    <article className="admin-panel" key={p.id}>
                      <div className={`project-swatch ${p.accent}`}>
                        {String(index + 1).padStart(2, "0")}
                      </div>
                      <div>
                        <h3>{p.title}</h3>
                        <p>
                          {p.category}{" "}
                          <span
                            className={`status-pill ${p.published ? "published" : ""}`}
                          >
                            {p.published ? "Published" : "Draft"}
                          </span>
                          {p.featured && (
                            <span className="status-pill">Featured</span>
                          )}
                        </p>
                      </div>
                      <div className="project-admin-actions">
                        <button
                          className="icon-button"
                          aria-label={`Move ${p.title} up`}
                          disabled={index === 0}
                          onClick={() => move(index, -1)}
                        >
                          <ArrowUp size={16} />
                        </button>
                        <button
                          className="icon-button"
                          aria-label={`Move ${p.title} down`}
                          disabled={index === content.projects.length - 1}
                          onClick={() => move(index, 1)}
                        >
                          <ArrowDown size={16} />
                        </button>
                        <button
                          className="button button-outline"
                          onClick={() => setEditing(p.id)}
                        >
                          Edit
                        </button>
                        <button
                          className="icon-button danger"
                          aria-label={`Delete ${p.title}`}
                          onClick={() => setDeleteId(p.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                      {deleteId === p.id && (
                        <div className="delete-confirm" role="alert">
                          <span>
                            Remove this project? This takes effect when you
                            save.
                          </span>
                          <button
                            onClick={() => {
                              update({
                                ...content,
                                projects: content.projects.filter(
                                  (item) => item.id !== p.id,
                                ),
                              });
                              setDeleteId(null);
                            }}
                          >
                            Remove project
                          </button>
                          <button onClick={() => setDeleteId(null)}>
                            Cancel
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                  {!content.projects.length && (
                    <p className="empty-state">
                      Your next project belongs here. Add one to get started.
                    </p>
                  )}
                </div>
              )}
            </>
          )}
          {tab === "Profile" && (
            <div className="admin-panel">
              <h2>Your story & contact details</h2>
              <p className="panel-intro">
                This content appears across your portfolio. Leave optional
                contact fields empty to hide them.
              </p>
              <div className="form-row">
                <Field
                  label="Full name"
                  value={content.profile.name}
                  onChange={(v) => profile("name", v)}
                />
                <Field
                  label="Role"
                  value={content.profile.role}
                  onChange={(v) => profile("role", v)}
                />
              </div>
              <div className="form-row">
                <Field
                  label="Location"
                  value={content.profile.location}
                  onChange={(v) => profile("location", v)}
                />
                <Field
                  label="Availability"
                  value={content.profile.availability}
                  onChange={(v) => profile("availability", v)}
                />
              </div>
              <Field
                label="Hero headline"
                value={content.profile.headline}
                onChange={(v) => profile("headline", v)}
                hint="Use two sentences to emphasize the second line."
              />
              <Field
                label="Introduction"
                value={content.profile.intro}
                multiline
                onChange={(v) => profile("intro", v)}
              />
              <Field
                label="About me"
                value={content.profile.about}
                multiline
                onChange={(v) => profile("about", v)}
                hint="Separate paragraphs with a blank line."
              />
              <Field
                label="Portrait image URL"
                value={content.profile.portrait}
                onChange={(v) => profile("portrait", v)}
              />
              <div className="form-row">
                <Field
                  label="Public email"
                  type="email"
                  value={content.profile.email}
                  onChange={(v) => profile("email", v)}
                />
                <Field
                  label="GitHub URL"
                  value={content.profile.github}
                  onChange={(v) => profile("github", v)}
                />
              </div>
              <div className="form-row">
                <Field
                  label="Telegram username"
                  value={content.profile.telegram}
                  onChange={(v) => profile("telegram", v)}
                  hint="Username only, with or without @."
                />
                <Field
                  label="WhatsApp number"
                  value={content.profile.whatsapp}
                  onChange={(v) => profile("whatsapp", v)}
                  hint="International format, for example +251 followed by your number."
                />
              </div>
            </div>
          )}
          {tab === "Toolkit & services" && (
            <>
              <div className="admin-panel">
                <div className="admin-section-title">
                  <h2>Core tech stack</h2>
                  <button
                    className="button button-outline"
                    onClick={() =>
                      update({
                        ...content,
                        skills: [
                          ...content.skills,
                          { category: "New category", items: ["New skill"] },
                        ],
                      })
                    }
                  >
                    <Plus size={16} /> Add group
                  </button>
                </div>
                {content.skills.map((group, i) => (
                  <div className="editable-group" key={i}>
                    <div className="form-row">
                      <Field
                        label="Category"
                        value={group.category}
                        onChange={(category) =>
                          update({
                            ...content,
                            skills: content.skills.map((s, j) =>
                              j === i ? { ...s, category } : s,
                            ),
                          })
                        }
                      />
                      <ListField
                        label="Technologies"
                        values={group.items}
                        onChange={(items) =>
                          update({
                            ...content,
                            skills: content.skills.map((s, j) =>
                              j === i ? { ...s, items } : s,
                            ),
                          })
                        }
                      />
                    </div>
                    <button
                      className="text-link danger"
                      disabled={content.skills.length === 1}
                      onClick={() =>
                        update({
                          ...content,
                          skills: content.skills.filter((_, j) => j !== i),
                        })
                      }
                    >
                      Remove group
                    </button>
                  </div>
                ))}
              </div>
              <div className="admin-panel">
                <div className="admin-section-title">
                  <h2>Services</h2>
                  <button
                    className="button button-outline"
                    onClick={() =>
                      update({
                        ...content,
                        services: [
                          ...content.services,
                          { title: "New service", description: "" },
                        ],
                      })
                    }
                  >
                    <Plus size={16} /> Add service
                  </button>
                </div>
                {content.services.map((service, i) => (
                  <div className="editable-group" key={i}>
                    <Field
                      label="Service title"
                      value={service.title}
                      onChange={(title) =>
                        update({
                          ...content,
                          services: content.services.map((s, j) =>
                            j === i ? { ...s, title } : s,
                          ),
                        })
                      }
                    />
                    <Field
                      label="Description"
                      value={service.description}
                      multiline
                      onChange={(description) =>
                        update({
                          ...content,
                          services: content.services.map((s, j) =>
                            j === i ? { ...s, description } : s,
                          ),
                        })
                      }
                    />
                    <button
                      className="text-link danger"
                      onClick={() =>
                        update({
                          ...content,
                          services: content.services.filter((_, j) => j !== i),
                        })
                      }
                    >
                      Remove service
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === "Inbox" && (
            <>
              <div className="admin-section-title">
                <p>Contact form submissions. Reply using your email app.</p>
                <select
                  aria-label="Filter inbox"
                  value={inboxFilter}
                  onChange={(e) => setInboxFilter(e.target.value)}
                >
                  <option value="active">Active messages</option>
                  <option value="new">Unread</option>
                  <option value="archived">Archived</option>
                  <option value="all">All messages</option>
                </select>
              </div>
              {messages
                .filter(
                  (m) =>
                    inboxFilter === "all" ||
                    (inboxFilter === "active"
                      ? m.status !== "archived"
                      : m.status === inboxFilter),
                )
                .map((m) => (
                  <article className="admin-panel inquiry" key={m.id}>
                    <div className="admin-section-title">
                      <div>
                        <h3>
                          {m.name}{" "}
                          <span
                            className={`status-pill ${m.status === "new" ? "published" : ""}`}
                          >
                            {m.status}
                          </span>
                        </h3>
                        <a href={`mailto:${m.email}`}>{m.email}</a>
                      </div>
                      <time
                        dateTime={new Date(Number(m.created_at)).toISOString()}
                      >
                        {new Date(Number(m.created_at)).toLocaleDateString(
                          "en-GB",
                          { timeZone: "UTC" },
                        )}
                      </time>
                    </div>
                    {m.service && <span className="eyebrow">{m.service}</span>}
                    <p className="message-body">{m.message}</p>
                    <div className="inquiry-actions">
                      <a
                        className="button button-outline"
                        href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.service || "Your portfolio inquiry"}`)}`}
                      >
                        Reply by email <ArrowUpRight size={15} />
                      </a>
                      {m.status === "new" && (
                        <button onClick={() => messageStatus(m.id, "read")}>
                          Mark as read
                        </button>
                      )}
                      <button
                        onClick={() =>
                          messageStatus(
                            m.id,
                            m.status === "archived" ? "read" : "archived",
                          )
                        }
                      >
                        {m.status === "archived" ? "Restore" : "Archive"}
                      </button>
                    </div>
                  </article>
                ))}
              {!messages.filter(
                (m) =>
                  inboxFilter === "all" ||
                  (inboxFilter === "active"
                    ? m.status !== "archived"
                    : m.status === inboxFilter),
              ).length && (
                <div className="empty-state">
                  <Inbox size={32} />
                  <h3>No messages here yet.</h3>
                  <p>
                    Messages sent through your contact form will appear here.
                  </p>
                </div>
              )}
            </>
          )}
        </fieldset>
      </div>
    </div>
  );
}

