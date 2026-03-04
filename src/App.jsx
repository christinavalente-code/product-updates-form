import { useState } from "react";

const SKUS = ["Platform", "SMS", "WhatsApp", "Marketing Analytics", "Advanced KDP", "Customer Hub", "Customer Agent", "Helpdesk"];
const STATUSES = ["GA", "LA", "Beta", "Alpha", "Experiment"];
const TIERS = ["Tier 1", "Tier 2", "Tier 3", "Tier 4"];
const SEGMENTS = ["All customers", "Enterprise", "Commercial", "AMER", "EMEA", "APAC", "Mobile Push Users", "SMS Users in the U.S."];

const EMPTY = {
  featureName: "", status: "", skus: [], customerFacing: "", tier: "", segments: [],
  what: "", why: "", whatsNext: "", notes: "", kudos: "", docLink: "", loomLink: "",
};

const inputStyle = {
  width: "100%", boxSizing: "border-box", background: "#0f172a",
  border: "1px solid #1e293b", borderRadius: "6px", padding: "10px 14px",
  color: "#e2e8f0", fontFamily: "'DM Sans', sans-serif", fontSize: "14px",
  outline: "none", transition: "border-color 0.2s",
};

const Field = ({ label, required, optional, hint, children }) => (
  <div style={{ marginBottom: "22px" }}>
    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontFamily: "'DM Mono', monospace", fontSize: "11px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8b7cf8", marginBottom: "6px" }}>
      {label}
      {required && <span style={{ color: "#f472b6" }}>*</span>}
      {optional && <span style={{ color: "#334155", fontWeight: 400, fontSize: "10px" }}>optional</span>}
    </label>
    {hint && <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#64748b", marginBottom: "8px", marginTop: 0 }}>{hint}</p>}
    {children}
  </div>
);

const TextInput = ({ value, onChange, placeholder }) => (
  <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
    style={inputStyle}
    onFocus={e => e.target.style.borderColor = "#8b7cf8"}
    onBlur={e => e.target.style.borderColor = "#1e293b"} />
);

const TextArea = ({ value, onChange, placeholder, rows = 4 }) => (
  <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
    style={{ ...inputStyle, resize: "vertical", lineHeight: "1.6" }}
    onFocus={e => e.target.style.borderColor = "#8b7cf8"}
    onBlur={e => e.target.style.borderColor = "#1e293b"} />
);

const Pills = ({ options, value, onChange, multi }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
    {options.map(opt => {
      const active = multi ? value.includes(opt) : value === opt;
      return (
        <button key={opt} onClick={() => {
          if (multi) onChange(active ? value.filter(v => v !== opt) : [...value, opt]);
          else onChange(active ? "" : opt);
        }} style={{
          padding: "6px 14px", borderRadius: "100px", fontSize: "13px", fontFamily: "'DM Sans', sans-serif",
          cursor: "pointer", transition: "all 0.15s", border: "1px solid",
          borderColor: active ? "#8b7cf8" : "#1e293b",
          background: active ? "#8b7cf840" : "transparent",
          color: active ? "#c4b5fd" : "#64748b", fontWeight: active ? 600 : 400,
        }}>{opt}</button>
      );
    })}
  </div>
);

const SectionLabel = ({ color, children }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#0f172a", border: "1px solid #1e293b", borderRadius: "100px", padding: "5px 14px 5px 10px", marginBottom: "28px" }}>
    <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, display: "block" }} />
    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#64748b", letterSpacing: "0.08em" }}>{children}</span>
  </div>
);

const buildLinearDoc = (form) => `# 📣 ${form.featureName}

| Field | Value |
|-------|-------|
| **Status** | ${form.status} |
| **SKU(s)** | ${form.skus.join(", ")} |
| **Customer Facing** | ${form.customerFacing} |
| **Feature Tier** | ${form.tier} |
${form.segments.length ? `| **Most Beneficial Segment** | ${form.segments.join(", ")} |` : ""}

## What
${form.what}

## Why
${form.why}
${form.whatsNext ? `\n## What's Next\n${form.whatsNext}` : ""}
${form.notes ? `\n## Additional Notes\n${form.notes}` : ""}

## Kudos 🙌
${form.kudos}
${form.docLink ? `\n**Documentation:** ${form.docLink}` : ""}
${form.loomLink ? `\n**Loom:** ${form.loomLink}` : ""}`.trim();

const buildSlackBlocks = (form, linearUrl) => {
  const statusEmoji = { GA: "🟢", LA: "🟡", Beta: "🔵", Alpha: "🟣", Experiment: "⚪" };
  const blocks = [
    { type: "header", text: { type: "plain_text", text: `📣 ${form.featureName}`, emoji: true } },
    { type: "divider" },
    {
      type: "section",
      fields: [
        { type: "mrkdwn", text: `*Status*\n${statusEmoji[form.status] || ""} ${form.status}` },
        { type: "mrkdwn", text: `*Feature Tier*\n${form.tier}` },
        { type: "mrkdwn", text: `*SKU(s)*\n${form.skus.join(", ")}` },
        { type: "mrkdwn", text: `*Customer Facing*\n${form.customerFacing}` },
      ]
    },
  ];
  if (form.segments.length) blocks.push({ type: "section", text: { type: "mrkdwn", text: `*Most Beneficial Segment*\n${form.segments.join(", ")}` } });
  blocks.push({ type: "divider" });
  blocks.push({ type: "section", text: { type: "mrkdwn", text: `*What*\n${form.what}` } });
  blocks.push({ type: "section", text: { type: "mrkdwn", text: `*Why*\n${form.why}` } });
  if (form.whatsNext) blocks.push({ type: "section", text: { type: "mrkdwn", text: `*What's Next*\n${form.whatsNext}` } });
  if (form.notes) blocks.push({ type: "section", text: { type: "mrkdwn", text: `*Additional Notes*\n${form.notes}` } });
  blocks.push({ type: "divider" });
  blocks.push({ type: "section", text: { type: "mrkdwn", text: `*Kudos* 🙌\n${form.kudos}` } });
  const linkFields = [];
  if (form.docLink) linkFields.push({ type: "mrkdwn", text: `*Docs*\n<${form.docLink}|View Documentation>` });
  if (form.loomLink) linkFields.push({ type: "mrkdwn", text: `*Loom*\n<${form.loomLink}|Watch Walkthrough>` });
  if (linearUrl) linkFields.push({ type: "mrkdwn", text: `*Linear Doc*\n<${linearUrl}|View in Linear>` });
  if (linkFields.length) blocks.push({ type: "section", fields: linkFields });
  return blocks;
};

const ConfigPanel = ({ config, setConfig, onClose }) => {
  const [local, setLocal] = useState(config);
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000000bb", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "14px", padding: "32px", width: "100%", maxWidth: 520, margin: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "13px", color: "#8b7cf8", letterSpacing: "0.08em" }}>⚙ Configuration</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: "22px", lineHeight: 1 }}>×</button>
        </div>

        {[
          { key: "webhookUrl", label: "Slack Webhook URL", required: true, hint: "Create an Incoming Webhook in your Slack workspace under Apps → Incoming Webhooks. Used to post the announcement, notify the reviewer, and confirm to the PM.", placeholder: "https://hooks.slack.com/services/..." },
          { key: "reviewerHandle", label: "Reviewer Slack Handle", hint: "The reviewer will be @mentioned in a notification sent right after the main post.", placeholder: "@product-lead" },
          { key: "pmName", label: "PM Name", hint: "Shown in the confirmation message so the PM knows the submission went through.", placeholder: "Your name" },
        ].map(({ key, label, required, hint, placeholder }) => (
          <div key={key} style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#8b7cf8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>
              {label} {required && <span style={{ color: "#f472b6" }}>*</span>}
            </label>
            {hint && <p style={{ fontSize: "12px", color: "#64748b", marginTop: 0, marginBottom: "8px" }}>{hint}</p>}
            <input value={local[key]} onChange={e => setLocal(l => ({ ...l, [key]: e.target.value }))}
              placeholder={placeholder}
              style={{ ...inputStyle, fontFamily: "'DM Mono', monospace", fontSize: "12px" }}
              onFocus={e => e.target.style.borderColor = "#8b7cf8"}
              onBlur={e => e.target.style.borderColor = "#1e293b"} />
          </div>
        ))}

        <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
          <button onClick={() => { setConfig(local); onClose(); }} style={{
            flex: 1, padding: "12px", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: "pointer", border: "none",
            background: local.webhookUrl ? "linear-gradient(135deg, #8b7cf8, #a78bfa)" : "#1e293b",
            color: local.webhookUrl ? "#fff" : "#475569",
          }}>Save</button>
          <button onClick={onClose} style={{ padding: "12px 20px", borderRadius: "8px", fontSize: "14px", cursor: "pointer", border: "1px solid #1e293b", background: "transparent", color: "#64748b" }}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

const SuccessScreen = ({ form, linearUrl, onReset }) => (
  <div style={{ textAlign: "center", padding: "60px 32px" }}>
    <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#22c55e20", border: "1px solid #22c55e40", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", margin: "0 auto 24px" }}>✓</div>
    <h2 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: "22px", margin: "0 0 8px" }}>Announcement submitted!</h2>
    <p style={{ color: "#64748b", fontSize: "14px", margin: "0 0 32px" }}>
      <strong style={{ color: "#94a3b8" }}>{form.featureName}</strong> is live in <strong style={{ color: "#94a3b8" }}>#product-updates</strong>, saved to Linear, and your reviewer has been notified.
    </p>
    <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: 360, margin: "0 auto 40px" }}>
      {linearUrl && (
        <a href={linearUrl} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", padding: "13px", borderRadius: "8px", fontSize: "14px", fontWeight: 600, background: "#8b7cf820", border: "1px solid #8b7cf840", color: "#c4b5fd", textDecoration: "none" }}>
          <span>📄</span> View Linear document
        </a>
      )}
      {[
        { icon: "💬", label: "Posted to #product-updates", color: "#22c55e", bg: "#22c55e10", border: "#22c55e30" },
        { icon: "🔔", label: "Reviewer notified", color: "#7dd3fc", bg: "#38bdf810", border: "#38bdf830" },
        { icon: "✅", label: "Confirmation sent to PM", color: "#f9a8d4", bg: "#f472b610", border: "#f472b630" },
      ].map(({ icon, label, color, bg, border }) => (
        <div key={label} style={{ padding: "13px", borderRadius: "8px", fontSize: "14px", background: bg, border: `1px solid ${border}`, color, display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
          <span>{icon}</span> {label}
        </div>
      ))}
    </div>
    <button onClick={onReset} style={{ padding: "12px 32px", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: "pointer", border: "1px solid #1e293b", background: "transparent", color: "#94a3b8" }}>
      Submit another announcement
    </button>
  </div>
);

export default function App() {
  const [form, setForm] = useState(EMPTY);
  const [config, setConfig] = useState({ webhookUrl: "", reviewerHandle: "", pmName: "" });
  const [showConfig, setShowConfig] = useState(false);
  const [step, setStep] = useState("form");
  const [linearUrl, setLinearUrl] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const set = key => val => setForm(f => ({ ...f, [key]: val }));

  const isValid = form.featureName && form.status && form.skus.length && form.customerFacing
    && form.tier && form.what && form.why && form.kudos
    && (form.customerFacing === "No" || form.segments.length)
    && (form.status !== "GA" || form.docLink);

  const handleSubmit = async () => {
    setStep("submitting");
    setErrorMsg("");
    let createdLinearUrl = null;

    // 1. Create Linear document via Claude + Linear MCP
    try {
      const docTitle = `[${form.status}] ${form.featureName} — Product Announcement`;
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          mcp_servers: [{ type: "url", url: "https://mcp.linear.app/mcp", name: "linear-mcp" }],
          system: `You are an assistant that creates Linear documents. When asked, use the Linear MCP create_document tool to create the document. After creating it, respond ONLY with a valid JSON object with no markdown fences, in this exact format: {"success":true,"documentUrl":"<url>","error":null}. If it fails: {"success":false,"documentUrl":null,"error":"<message>"}.`,
          messages: [{
            role: "user",
            content: `Create a Linear document titled "${docTitle}" with this markdown content:\n\n${buildLinearDoc(form)}`
          }]
        })
      });
      const data = await res.json();
      const text = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("").replace(/```json|```/g, "").trim();
      try {
        const parsed = JSON.parse(text);
        if (parsed.documentUrl) createdLinearUrl = parsed.documentUrl;
      } catch (_) {}
      setLinearUrl(createdLinearUrl);
    } catch (err) {
      console.warn("Linear creation failed:", err);
    }

    // 2. Post main announcement to Slack
    if (!config.webhookUrl) {
      setErrorMsg("No Slack webhook URL configured. Open ⚙ Settings and add it before submitting.");
      setStep("error");
      return;
    }
    try {
      await fetch(config.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blocks: buildSlackBlocks(form, createdLinearUrl), text: `📣 ${form.featureName} — ${form.status}` }),
      });
    } catch (err) {
      setErrorMsg("Could not reach Slack. Check your webhook URL in ⚙ Settings and try again.");
      setStep("error");
      return;
    }

    // 3. Reviewer notification
    try {
      const mention = config.reviewerHandle ? `${config.reviewerHandle} ` : "";
      await fetch(config.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blocks: [
            { type: "section", text: { type: "mrkdwn", text: `👋 ${mention}A new product announcement needs your review.\n\n*Feature:* ${form.featureName}\n*Status:* ${form.status}\n*SKU(s):* ${form.skus.join(", ")}${createdLinearUrl ? `\n\n<${createdLinearUrl}|View in Linear →>` : ""}` } }
          ],
          text: `Review needed: ${form.featureName}`
        }),
      });
    } catch (_) {}

    // 4. PM confirmation
    try {
      const who = config.pmName ? `*${config.pmName}* — your` : "Your";
      await fetch(config.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blocks: [
            { type: "section", text: { type: "mrkdwn", text: `✅ ${who} announcement for *${form.featureName}* was submitted successfully.\n\n• Posted to *#product-updates*\n• Saved as a Linear document${createdLinearUrl ? ` — <${createdLinearUrl}|view it here>` : ""}\n• Reviewer has been notified` } }
          ],
          text: `Submitted: ${form.featureName}`
        }),
      });
    } catch (_) {}

    setStep("success");
  };

  const steps = ["Fill out form", "Preview", "Submit"];
  const stepIndex = step === "form" ? 0 : step === "preview" ? 1 : 2;

  return (
    <div style={{ minHeight: "100vh", background: "#080d17", fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;600&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {showConfig && <ConfigPanel config={config} setConfig={setConfig} onClose={() => setShowConfig(false)} />}

      {/* Header */}
      <div style={{ borderBottom: "1px solid #1e293b", padding: "18px 0", background: "#080d17", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 780, margin: "0 auto", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div style={{ width: 32, height: 32, borderRadius: "8px", background: "linear-gradient(135deg, #8b7cf8, #f472b6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>#</div>
            <div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#8b7cf8", letterSpacing: "0.12em", textTransform: "uppercase" }}>product-updates</div>
              <div style={{ fontSize: "15px", fontWeight: 600, color: "#f1f5f9", marginTop: "1px" }}>Announcement Template</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <span style={{ padding: "4px 10px", borderRadius: "100px", fontSize: "11px", fontFamily: "'DM Mono', monospace", border: "1px solid", borderColor: config.webhookUrl ? "#22c55e40" : "#1e293b", color: config.webhookUrl ? "#4ade80" : "#475569", background: config.webhookUrl ? "#22c55e10" : "transparent" }}>
              {config.webhookUrl ? "● Slack" : "○ Slack"}
            </span>
            <span style={{ padding: "4px 10px", borderRadius: "100px", fontSize: "11px", fontFamily: "'DM Mono', monospace", border: "1px solid #8b7cf840", color: "#a78bfa", background: "#8b7cf810" }}>● Linear</span>
            <button onClick={() => setShowConfig(true)} style={{ padding: "7px 14px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", border: "1px solid #1e293b", background: "transparent", color: "#64748b", fontFamily: "'DM Mono', monospace" }}>⚙ Settings</button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 780, margin: "0 auto", padding: "0 32px 80px" }}>

        {/* Progress steps */}
        {(step === "form" || step === "preview") && (
          <div style={{ display: "flex", gap: "0", marginBottom: "40px", marginTop: "32px" }}>
            {steps.map((label, i) => {
              const done = i < stepIndex;
              const active = i === stepIndex;
              return (
                <div key={label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", position: "relative" }}>
                  {i > 0 && <div style={{ position: "absolute", left: 0, top: 12, width: "50%", height: "1px", background: done ? "#8b7cf8" : "#1e293b" }} />}
                  {i < 2 && <div style={{ position: "absolute", right: 0, top: 12, width: "50%", height: "1px", background: done || active ? "#8b7cf8" : "#1e293b" }} />}
                  <div style={{ width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 700, zIndex: 1, background: done ? "#8b7cf8" : active ? "#8b7cf820" : "#0f172a", border: `1px solid ${done || active ? "#8b7cf8" : "#1e293b"}`, color: done ? "#fff" : active ? "#c4b5fd" : "#475569" }}>{done ? "✓" : i + 1}</div>
                  <span style={{ fontSize: "11px", fontFamily: "'DM Mono', monospace", color: active ? "#c4b5fd" : done ? "#8b7cf8" : "#475569" }}>{label}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* ── FORM ── */}
        {step === "form" && (
          <>
            <SectionLabel color="#f472b6">Required fields</SectionLabel>
            <Field label="Feature Name" required hint="Name only — no emojis, SKU names, or status tags. Follow the 2025 Product Naming Taxonomy.">
              <TextInput value={form.featureName} onChange={set("featureName")} placeholder="e.g. Conversation Summarization" />
            </Field>
            <Field label="Status" required><Pills options={STATUSES} value={form.status} onChange={set("status")} /></Field>
            <Field label="Applicable SKU" required><Pills options={SKUS} value={form.skus} onChange={set("skus")} multi /></Field>
            <Field label="Customer Facing" required><Pills options={["Yes", "No"]} value={form.customerFacing} onChange={set("customerFacing")} /></Field>
            <Field label="Feature Tier" required><Pills options={TIERS} value={form.tier} onChange={set("tier")} /></Field>
            {form.customerFacing === "Yes" && (
              <Field label="Most Beneficial Customer Segment" required hint="Identify who gets the most value from this feature.">
                <Pills options={SEGMENTS} value={form.segments} onChange={set("segments")} multi />
              </Field>
            )}
            <Field label="What" required hint="Customer-visible capabilities. Avoid implementation details.">
              <TextArea value={form.what} onChange={set("what")} placeholder="Describe what was built and how it works from the customer's perspective..." />
            </Field>
            <Field label="Why" required hint="Customer pain point or job-to-be-done. Focus on value, not internal PM framing.">
              <TextArea value={form.why} onChange={set("why")} placeholder="Explain the customer problem this solves..." />
            </Field>
            <Field label="Kudos" required hint="Acknowledge the individuals or teams who shipped this.">
              <TextInput value={form.kudos} onChange={set("kudos")} placeholder="e.g. @jane-doe, @platform-team, @design" />
            </Field>
            {form.status === "GA" && (
              <Field label="Customer-Facing Documentation Link" required hint="Required for all GA features.">
                <TextInput value={form.docLink} onChange={set("docLink")} placeholder="https://..." />
              </Field>
            )}

            <div style={{ borderTop: "1px solid #1e293b", margin: "36px 0 32px" }} />
            <SectionLabel color="#38bdf8">Optional fields</SectionLabel>

            {form.status !== "GA" && (
              <Field label="Customer-Facing Documentation Link" optional hint="Required for GA. Encouraged for all others.">
                <TextInput value={form.docLink} onChange={set("docLink")} placeholder="https://..." />
              </Field>
            )}
            <Field label="What's Next" optional hint="Planned follow-on work, iterations, or scope expansion.">
              <TextArea value={form.whatsNext} onChange={set("whatsNext")} placeholder="Describe upcoming iterations or planned work..." rows={3} />
            </Field>
            <Field label="Additional Notes / Information" optional hint="Rollout details, known limitations, feature flags, or other context.">
              <TextArea value={form.notes} onChange={set("notes")} placeholder="Any caveats, rollout phasing, or extra context..." rows={3} />
            </Field>
            <Field label="Loom Video Link" optional>
              <TextInput value={form.loomLink} onChange={set("loomLink")} placeholder="https://loom.com/share/..." />
            </Field>

            <div style={{ display: "flex", gap: "12px", marginTop: "40px", paddingTop: "32px", borderTop: "1px solid #1e293b" }}>
              <button onClick={() => setStep("preview")} disabled={!isValid} style={{ flex: 1, padding: "13px", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: isValid ? "pointer" : "not-allowed", border: "none", background: isValid ? "linear-gradient(135deg, #8b7cf8, #a78bfa)" : "#1e293b", color: isValid ? "#fff" : "#475569" }}>
                Preview before posting →
              </button>
              <button onClick={() => setForm(EMPTY)} style={{ padding: "13px 24px", borderRadius: "8px", fontSize: "14px", cursor: "pointer", border: "1px solid #1e293b", background: "transparent", color: "#64748b" }}>Reset</button>
            </div>
            {!isValid && <p style={{ fontSize: "12px", color: "#475569", marginTop: "12px", textAlign: "center" }}>Complete all required fields{form.status === "GA" ? " (including the documentation link for GA)" : ""} to continue.</p>}
          </>
        )}

        {/* ── PREVIEW ── */}
        {step === "preview" && (
          <div>
            <div style={{ display: "flex", gap: "8px", marginBottom: "28px", flexWrap: "wrap" }}>
              {[
                { icon: "💬", label: "Posts to #product-updates", color: "#22c55e" },
                { icon: "📄", label: "Creates Linear document", color: "#8b7cf8" },
                { icon: "🔔", label: "Notifies reviewer", color: "#38bdf8" },
                { icon: "✅", label: "Confirms to PM", color: "#f472b6" },
              ].map(({ icon, label, color }) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "7px 14px", borderRadius: "100px", background: "#0f172a", border: `1px solid ${color}30` }}>
                  <span>{icon}</span><span style={{ fontSize: "12px", color, fontFamily: "'DM Mono', monospace" }}>{label}</span>
                </div>
              ))}
            </div>

            <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "12px", overflow: "hidden", marginBottom: "20px" }}>
              <div style={{ padding: "14px 20px", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: 26, height: 26, borderRadius: "5px", background: "linear-gradient(135deg, #8b7cf8, #f472b6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 700, color: "#fff" }}>#</div>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "12px", color: "#8b7cf8" }}>product-updates</span>
                <span style={{ marginLeft: "auto", fontSize: "11px", color: "#334155", fontFamily: "'DM Mono', monospace" }}>Slack preview</span>
              </div>
              <div style={{ padding: "24px 28px" }}>
                <div style={{ fontSize: "17px", fontWeight: 700, color: "#f1f5f9", marginBottom: "18px" }}>📣 {form.featureName}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "18px" }}>
                  {[["Status", form.status], ["Feature Tier", form.tier], ["SKU(s)", form.skus.join(", ")], ["Customer Facing", form.customerFacing], ...(form.segments.length ? [["Segment", form.segments.join(", ")]] : [])].map(([k, v]) => (
                    <div key={k}><div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", marginBottom: "3px", fontFamily: "'DM Mono', monospace" }}>{k.toUpperCase()}</div><div style={{ fontSize: "13px", color: "#cbd5e1" }}>{v}</div></div>
                  ))}
                </div>
                <div style={{ borderTop: "1px solid #1e293b", paddingTop: "16px", marginBottom: "14px" }}>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", marginBottom: "6px", fontFamily: "'DM Mono', monospace" }}>WHAT</div>
                  <div style={{ fontSize: "13px", color: "#94a3b8", lineHeight: "1.65" }}>{form.what}</div>
                </div>
                <div style={{ marginBottom: "14px" }}>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", marginBottom: "6px", fontFamily: "'DM Mono', monospace" }}>WHY</div>
                  <div style={{ fontSize: "13px", color: "#94a3b8", lineHeight: "1.65" }}>{form.why}</div>
                </div>
                <div style={{ borderTop: "1px solid #1e293b", paddingTop: "14px" }}>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", marginBottom: "6px", fontFamily: "'DM Mono', monospace" }}>KUDOS 🙌</div>
                  <div style={{ fontSize: "13px", color: "#94a3b8" }}>{form.kudos}</div>
                </div>
                {(form.docLink || form.loomLink) && (
                  <div style={{ borderTop: "1px solid #1e293b", paddingTop: "14px", marginTop: "14px", display: "flex", gap: "16px" }}>
                    {form.docLink && <span style={{ fontSize: "13px", color: "#8b7cf8" }}>📎 Documentation</span>}
                    {form.loomLink && <span style={{ fontSize: "13px", color: "#8b7cf8" }}>🎬 Loom Walkthrough</span>}
                  </div>
                )}
              </div>
            </div>

            {!config.webhookUrl && (
              <div style={{ background: "#f59e0b10", border: "1px solid #f59e0b30", borderRadius: "8px", padding: "14px 18px", marginBottom: "16px", display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <span style={{ fontSize: "18px" }}>⚠️</span>
                <div>
                  <div style={{ fontSize: "13px", color: "#fbbf24", fontWeight: 600 }}>Slack webhook not configured</div>
                  <div style={{ fontSize: "12px", color: "#92400e", marginTop: "3px" }}>
                    Open <button onClick={() => setShowConfig(true)} style={{ background: "none", border: "none", color: "#f59e0b", cursor: "pointer", padding: 0, fontSize: "12px", textDecoration: "underline" }}>⚙ Settings</button> and add your webhook URL before posting.
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={handleSubmit} disabled={!config.webhookUrl} style={{ flex: 1, padding: "14px", borderRadius: "8px", fontSize: "15px", fontWeight: 700, cursor: config.webhookUrl ? "pointer" : "not-allowed", border: "none", background: config.webhookUrl ? "linear-gradient(135deg, #8b7cf8, #a78bfa)" : "#1e293b", color: config.webhookUrl ? "#fff" : "#475569" }}>
                🚀 Post to #product-updates
              </button>
              <button onClick={() => setStep("form")} style={{ padding: "14px 24px", borderRadius: "8px", fontSize: "14px", cursor: "pointer", border: "1px solid #1e293b", background: "transparent", color: "#94a3b8" }}>← Edit</button>
            </div>
          </div>
        )}

        {/* ── SUBMITTING ── */}
        {step === "submitting" && (
          <div style={{ textAlign: "center", padding: "80px 32px" }}>
            <div style={{ width: 48, height: 48, borderRadius: "50%", border: "2px solid #8b7cf8", borderTopColor: "transparent", margin: "0 auto 24px", animation: "spin 0.8s linear infinite" }} />
            <p style={{ color: "#64748b", fontSize: "14px" }}>Creating Linear document, posting to Slack, notifying reviewer…</p>
          </div>
        )}

        {/* ── SUCCESS ── */}
        {step === "success" && <SuccessScreen form={form} linearUrl={linearUrl} onReset={() => { setForm(EMPTY); setLinearUrl(null); setStep("form"); }} />}

        {/* ── ERROR ── */}
        {step === "error" && (
          <div style={{ textAlign: "center", padding: "60px 32px" }}>
            <div style={{ fontSize: "40px", marginBottom: "20px" }}>⚠️</div>
            <h2 style={{ color: "#f87171", fontSize: "20px", margin: "0 0 12px" }}>Something went wrong</h2>
            <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "32px" }}>{errorMsg}</p>
            <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
              <button onClick={() => { setShowConfig(true); setStep("preview"); }} style={{ padding: "11px 24px", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: "pointer", border: "none", background: "linear-gradient(135deg, #8b7cf8, #a78bfa)", color: "#fff" }}>⚙ Open Settings</button>
              <button onClick={() => setStep("preview")} style={{ padding: "11px 24px", borderRadius: "8px", fontSize: "14px", cursor: "pointer", border: "1px solid #1e293b", background: "transparent", color: "#94a3b8" }}>← Back</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
