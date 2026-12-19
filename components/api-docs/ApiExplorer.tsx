"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import type { OpenApiDocument } from "@/lib/openapi";

type Param = {
  name: string;
  in: "query" | "path";
  required?: boolean;
  description?: string;
  example?: string;
  schema?: { enum?: string[] };
};

type Operation = {
  operationId: string;
  method: string;
  path: string;
  summary: string;
  description?: string;
  tags: string[];
  security?: unknown[];
  parameters?: Param[];
  requestBody?: { content: Record<string, { example?: unknown }> };
  responses: Record<string, { description: string }>;
};

type Result = { status: number; ms: number; retryAfter: string | null; body: string };

const METHOD_STYLE: Record<string, string> = {
  GET: "border border-primary text-primary",
  POST: "bg-primary text-white",
  DELETE: "bg-error-container text-on-error-container",
};

/** Les opérations du contrat OpenAPI, à plat : une par couple (chemin, méthode). */
function listOperations(spec: OpenApiDocument): Operation[] {
  return Object.entries(spec.paths).flatMap(([path, methods]) =>
    Object.entries(methods).map(([method, op]) => ({ ...(op as Omit<Operation, "method" | "path">), method: method.toUpperCase(), path })),
  );
}

function MethodBadge({ method }: { method: string }) {
  return (
    <span className={`inline-block w-16 shrink-0 rounded-sm py-0.5 text-center font-mono text-[11px] font-medium ${METHOD_STYLE[method] ?? ""}`}>
      {method}
    </span>
  );
}

export function ApiExplorer({ spec }: { spec: OpenApiDocument }) {
  const operations = listOperations(spec);
  const [selectedId, setSelectedId] = useState(operations[0]?.operationId);
  // L'id de la dernière note créée, repris par DELETE : créer en Alice, passer sur Bob, supprimer → 403.
  const [lastNoteId, setLastNoteId] = useState("");
  const selected = operations.find((op) => op.operationId === selectedId) ?? operations[0];

  return (
    <div className="grid gap-6 md:grid-cols-[260px_minmax(0,1fr)]">
      <nav aria-label="Routes de l'API" className="flex flex-col gap-4">
        {spec.tags.map((tag) => {
          const ops = operations.filter((op) => op.tags.includes(tag.name));
          if (ops.length === 0) return null;
          return (
            <div key={tag.name} className="flex flex-col gap-1">
              <h2 className="font-display text-[13px] font-bold uppercase tracking-[0.12em] text-on-surface-variant">{tag.name}</h2>
              {ops.map((op) => (
                <button
                  key={op.operationId}
                  type="button"
                  onClick={() => setSelectedId(op.operationId)}
                  aria-current={op.operationId === selected.operationId ? "true" : undefined}
                  className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-left text-label-sm text-on-surface hover:bg-surface-low aria-[current=true]:bg-surface-lowest aria-[current=true]:ring-1 aria-[current=true]:ring-primary"
                >
                  <MethodBadge method={op.method} />
                  <span className="truncate font-mono">{op.path}</span>
                </button>
              ))}
            </div>
          );
        })}
      </nav>

      {/* key : changer de route remonte le panneau, donc ses champs et son résultat repartent de zéro. */}
      <OperationPanel
        key={selected.operationId}
        op={selected}
        defaults={{ id: lastNoteId }}
        onCreatedNote={setLastNoteId}
      />
    </div>
  );
}

function OperationPanel({
  op,
  defaults,
  onCreatedNote,
}: {
  op: Operation;
  defaults: Record<string, string>;
  onCreatedNote: (id: string) => void;
}) {
  const params = op.parameters ?? [];
  const example = op.requestBody?.content["application/json"]?.example;
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(params.map((p) => [p.name, defaults[p.name] || p.example || ""])),
  );
  const [body, setBody] = useState(example === undefined ? "" : JSON.stringify(example, null, 2));
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let url = op.path;
    const query = new URLSearchParams();
    for (const p of params) {
      const value = values[p.name]?.trim() ?? "";
      if (p.in === "path") url = url.replace(`{${p.name}}`, encodeURIComponent(value));
      else if (value) query.set(p.name, value);
    }
    if (query.size > 0) url += `?${query}`;

    setPending(true);
    const started = performance.now();
    try {
      // Même origine : le navigateur joint tout seul le cookie de session (HttpOnly, illisible ici).
      const response = await fetch(url, {
        method: op.method,
        headers: op.requestBody ? { "content-type": "application/json" } : undefined,
        body: op.requestBody ? body : undefined,
      });
      const text = await response.text();
      let pretty = text;
      try {
        const parsed = JSON.parse(text);
        pretty = JSON.stringify(parsed, null, 2);
        if (op.operationId === "createNote" && response.status === 201) onCreatedNote(parsed.id);
      } catch {
        // pas du JSON (204 sans contenu) : on affiche le texte tel quel
      }
      setResult({ status: response.status, ms: Math.round(performance.now() - started), retryAfter: response.headers.get("Retry-After"), body: pretty });
    } catch (error) {
      setResult({ status: 0, ms: Math.round(performance.now() - started), retryAfter: null, body: String(error) });
    } finally {
      setPending(false);
    }
  }

  const ok = result !== null && result.status >= 200 && result.status < 300;

  return (
    <section aria-labelledby={`${op.operationId}-title`} className="flex min-w-0 flex-col gap-5 rounded-md border border-outline-variant bg-surface-lowest p-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <MethodBadge method={op.method} />
          <code className="font-mono text-mono text-on-surface">{op.path}</code>
          {op.security && (
            <span className="rounded-full bg-status-neutral px-2 py-0.5 text-label-sm text-on-status-neutral">session</span>
          )}
        </div>
        <h2 id={`${op.operationId}-title`} className="text-title text-on-surface">{op.summary}</h2>
        {op.description && <p className="max-w-prose text-body text-on-surface-variant">{op.description}</p>}
      </div>

      <form onSubmit={send} className="flex flex-col gap-4">
        {params.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {params.map((p) => {
              const id = `${op.operationId}-${p.name}`;
              const field =
                "w-full rounded-sm border border-outline-variant bg-surface-lowest px-3 py-2 font-mono text-mono text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary";
              return (
                <div key={p.name} className="flex flex-col gap-1">
                  <label htmlFor={id} className="text-label-sm text-on-surface-variant">
                    <span className="font-mono text-on-surface">{p.name}</span> · {p.in === "path" ? "chemin" : "requête"}
                    {p.required ? " · requis" : ""}
                    {p.description ? ` · ${p.description}` : ""}
                  </label>
                  {p.schema?.enum ? (
                    <select id={id} value={values[p.name]} onChange={(e) => setValues({ ...values, [p.name]: e.target.value })} className={field}>
                      <option value="">(aucun)</option>
                      {p.schema.enum.map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                  ) : (
                    <input id={id} value={values[p.name]} onChange={(e) => setValues({ ...values, [p.name]: e.target.value })} className={field} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {op.requestBody && (
          <div className="flex flex-col gap-1">
            <label htmlFor={`${op.operationId}-body`} className="text-label-sm text-on-surface-variant">Body JSON</label>
            <textarea
              id={`${op.operationId}-body`}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={5}
              spellCheck={false}
              className="w-full rounded-sm border border-outline-variant bg-surface-lowest px-3 py-2 font-mono text-mono text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        )}

        <div>
          <Button type="submit" disabled={pending}>{pending ? "Envoi…" : "Envoyer la requête"}</Button>
        </div>
      </form>

      {result && (
        <div className="flex flex-col gap-2" aria-live="polite">
          <div className="flex flex-wrap items-center gap-3 text-label-sm text-on-surface-variant">
            <span className={`rounded-full px-2 py-0.5 font-mono font-medium ${ok ? "bg-status-active text-on-status-active" : "bg-error-container text-on-error-container"}`}>
              {result.status === 0 ? "réseau" : result.status}
            </span>
            <span className="font-mono tabular-nums">{result.ms} ms</span>
            {result.retryAfter && <span>Retry-After : {result.retryAfter} s</span>}
          </div>
          <pre className="max-h-80 overflow-auto rounded-sm border border-outline-variant bg-surface p-3 font-mono text-[12px] leading-5 text-on-surface">
            {result.body || "(pas de contenu)"}
          </pre>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <h3 className="text-label-sm text-on-surface-variant">Réponses possibles</h3>
        <ul className="flex flex-col divide-y divide-outline-variant rounded-sm border border-outline-variant">
          {Object.entries(op.responses).map(([status, response]) => (
            <li key={status} className="flex gap-3 px-3 py-2 text-body">
              <span className="w-10 shrink-0 font-mono text-mono text-on-surface">{status}</span>
              <span className="text-on-surface-variant">{response.description}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
