"use client"

import { useState } from "react"
import type { Field } from "@/content/schema"
import { adminFetch } from "./api"
import { MediaField } from "./media-field"

type Issue = { path: string; message: string }
type Props = {
  field: Field
  path: string
  value: unknown
  issues: Issue[]
  onChange: (value: unknown) => void
}
type Translated<V> = { en: V; fr: V }

function FieldError({ path, issues }: { path: string; issues: Issue[] }) {
  const issue = issues.find((item) => item.path === path || item.path.startsWith(`${path}.`))
  return issue ? <p role="alert" className="mt-1 text-xs text-destructive">{issue.message}</p> : null
}

function TextInput({
  multiline,
  value,
  onChange,
  type = "text",
  label,
}: {
  multiline: boolean
  value: string
  onChange: (value: string) => void
  type?: string
  label: string
}) {
  return multiline ? (
    <textarea
      aria-label={label}
      className="admin-input"
      rows={Math.min(10, Math.max(3, Math.ceil(value.length / 70) + 1))}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  ) : (
    <input aria-label={label} type={type} className="admin-input" value={value} onChange={(event) => onChange(event.target.value)} />
  )
}

function Heading({ field }: { field: Field }) {
  return (
    <div className="mb-1">
      <p className="text-sm font-medium">{field.label}</p>
      {field.help && <p className="text-xs text-muted-foreground">{field.help}</p>}
    </div>
  )
}

function Limit({ value, max }: { value: string; max?: number }) {
  if (!max) return null
  return (
    <p className={`mt-0.5 text-right text-xs ${value.length > max ? "text-destructive" : "text-muted-foreground"}`}>
      {value.length} / {max}
    </p>
  )
}

function TranslatedText({ field, path, value, issues, onChange }: Props & { field: Extract<Field, { kind: "text" | "textarea" }> }) {
  const current = value as Translated<string>
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function translate() {
    if (current.fr && !window.confirm("Replace the current French text?")) return
    setBusy(true)
    setError("")
    const result = await adminFetch("/api/admin/translate", {
      method: "POST",
      json: { text: current.en, target: "FR" },
    })
    setBusy(false)
    if (result.ok) onChange({ ...current, fr: result.data.text })
    else setError(result.error)
  }

  const multiline = field.kind === "textarea"
  return (
    <div>
      <Heading field={field} />
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">English</p>
          <TextInput label={`${field.label} (English)`} multiline={multiline} value={current.en} onChange={(en) => onChange({ ...current, en })} />
          <Limit value={current.en} max={field.maxLength} />
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <p className="text-xs text-muted-foreground">French</p>
            {current.en && (
              <button type="button" disabled={busy} onClick={translate} className="text-xs underline">
                {busy ? "Translating…" : "Translate from English"}
              </button>
            )}
          </div>
          <TextInput label={`${field.label} (French)`} multiline={multiline} value={current.fr} onChange={(fr) => onChange({ ...current, fr })} />
          <Limit value={current.fr} max={field.maxLength} />
        </div>
      </div>
      {error && <p role="alert" className="mt-1 text-xs text-destructive">{error}</p>}
      <FieldError path={path} issues={issues} />
    </div>
  )
}

const fromLines = (text: string) => text.split("\n").map((line) => line.trimEnd())
const cleanLines = (lines: string[]) => lines.filter((line, index) => line !== "" || index === lines.length - 1)

function ListEditor({ field, path, value, issues, onChange }: Props & { field: Extract<Field, { kind: "list" }> }) {
  const items = value as Record<string, unknown>[]
  const [dragged, setDragged] = useState<number | null>(null)

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length || from === to) return
    const next = [...items]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    onChange(next)
  }

  function titleOf(item: Record<string, unknown>, index: number) {
    const title = item[field.itemTitle]
    const text = typeof title === "string" ? title : (title as Translated<string> | undefined)?.en
    return text || `Item ${index + 1}`
  }

  function blank(fields: Field[]): Record<string, unknown> {
    return Object.fromEntries(
      fields.map((child) => {
        switch (child.kind) {
          case "text":
          case "textarea":
            return [child.key, child.translated ? { en: "", fr: "" } : ""]
          case "strings":
            return [child.key, child.translated ? { en: [], fr: [] } : []]
          case "list":
            return [child.key, []]
          default:
            return [child.key, ""]
        }
      })
    )
  }

  return (
    <div>
      <Heading field={field} />
      <div className="space-y-2">
        {items.map((item, index) => (
          <details
            key={index}
            open={issues.some((issue) => issue.path.startsWith(`${path}.${index}.`))}
            className="rounded border border-border bg-card"
            draggable
            onDragStart={(event) => {
              event.stopPropagation()
              setDragged(index)
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.stopPropagation()
              if (dragged !== null) move(dragged, index)
              setDragged(null)
            }}
          >
            <summary className="flex cursor-pointer items-center justify-between gap-2 p-2 text-sm">
              <span className="truncate">{titleOf(item, index)}</span>
              <span className="flex shrink-0 gap-1">
                <button type="button" aria-label="Move up" className="admin-button" onClick={(event) => { event.preventDefault(); move(index, index - 1) }}>↑</button>
                <button type="button" aria-label="Move down" className="admin-button" onClick={(event) => { event.preventDefault(); move(index, index + 1) }}>↓</button>
                <button
                  type="button"
                  className="admin-button"
                  onClick={(event) => {
                    event.preventDefault()
                    if (window.confirm(`Remove "${titleOf(item, index)}"?`)) onChange(items.filter((_, i) => i !== index))
                  }}
                >
                  Remove
                </button>
              </span>
            </summary>
            <div className="space-y-4 border-t border-border p-3">
              {field.fields.map((child) => (
                <FieldEditor
                  key={child.key}
                  field={child}
                  path={`${path}.${index}.${child.key}`}
                  issues={issues}
                  value={item[child.key]}
                  onChange={(next) => onChange(items.map((row, i) => (i === index ? { ...row, [child.key]: next } : row)))}
                />
              ))}
            </div>
          </details>
        ))}
      </div>
      <button type="button" className="admin-button mt-2" onClick={() => onChange([...items, blank(field.fields)])}>
        Add
      </button>
    </div>
  )
}

export function FieldEditor(props: Props) {
  const { field, path, value, issues, onChange } = props

  switch (field.kind) {
    case "text":
    case "textarea":
      if (field.translated) return <TranslatedText {...props} field={field} />
      return (
        <div>
          <Heading field={field} />
          <TextInput label={field.label} multiline={field.kind === "textarea"} value={value as string} onChange={onChange} />
          <FieldError path={path} issues={issues} />
        </div>
      )
    case "strings": {
      if (!field.translated) {
        return (
          <div>
            <Heading field={field} />
            <TextInput label={field.label} multiline value={(value as string[]).join("\n")} onChange={(text) => onChange(cleanLines(fromLines(text)))} />
          </div>
        )
      }
      const current = value as Translated<string[]>
      return (
        <div>
          <Heading field={field} />
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">English</p>
              <TextInput label={`${field.label} (English)`} multiline value={current.en.join("\n")} onChange={(text) => onChange({ ...current, en: cleanLines(fromLines(text)) })} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">French</p>
              <TextInput label={`${field.label} (French)`} multiline value={current.fr.join("\n")} onChange={(text) => onChange({ ...current, fr: cleanLines(fromLines(text)) })} />
            </div>
          </div>
        </div>
      )
    }
    case "url":
    case "email":
    case "slug":
      return (
        <div>
          <Heading field={field} />
          <TextInput label={field.label} multiline={false} type={field.kind === "email" ? "email" : "text"} value={value as string} onChange={onChange} />
          <FieldError path={path} issues={issues} />
        </div>
      )
    case "image":
    case "file":
      return (
        <div>
          <Heading field={field} />
          <MediaField kind={field.kind} value={value as string} onChange={onChange} />
          <FieldError path={path} issues={issues} />
        </div>
      )
    case "list":
      return <ListEditor {...props} field={field} />
  }
}
