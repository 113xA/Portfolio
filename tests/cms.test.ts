import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { DEFAULTS } from "@/content/defaults"
import { DOCUMENT_IDS, DOCUMENTS } from "@/content/schema"
import type { ReleasesContent, SettingsContent } from "@/content/types"
import { localize } from "@/lib/cms/fields"
import {
  discardDraft,
  documentStatus,
  exportAll,
  getDraft,
  getPublished,
  importAll,
  listVersions,
  publish,
  restoreVersion,
  saveDraft,
  validate,
  ValidationError,
} from "@/lib/cms/store"
import { closeDb } from "@/lib/db"

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-cms-"))

beforeAll(() => {
  process.env.PORTFOLIO_DATA_DIR = dir
})
afterAll(() => {
  closeDb()
  fs.rmSync(dir, { recursive: true, force: true })
})

describe("default content", () => {
  it.each(DOCUMENT_IDS)("%s matches its schema", (id) => {
    expect(() => validate(id, DEFAULTS[id])).not.toThrow()
  })

  it("no longer mentions the old names", () => {
    const text = JSON.stringify(DEFAULTS).toLowerCase()
    expect(text).not.toMatch(/\bopus\b/)
    expect(text).not.toContain("113xa.live")
    expect(text).not.toContain("music113xa")
  })
})

describe("validation", () => {
  it("rejects script links and strips unknown keys", () => {
    const data = { ...getDraft("settings"), github: "javascript:alert(1)" }
    expect(() => validate("settings", data)).toThrow(ValidationError)
    const clean = validate("settings", { ...getDraft("settings"), extra: "x" })
    expect(clean).not.toHaveProperty("extra")
  })

  it("requires unique release addresses", () => {
    const items = (getDraft("releases") as { items: unknown[] }).items
    expect(() => validate("releases", { items: [items[0], items[0]] })).toThrow(ValidationError)
  })
})

describe("draft and publish", () => {
  it("keeps drafts private until published, and can restore versions", () => {
    const original = getPublished("settings")
    saveDraft("settings", { ...original, fullName: "First" })
    expect(getPublished("settings").fullName).toBe(original.fullName)
    expect(getDraft("settings").fullName).toBe("First")
    expect(documentStatus("settings").hasDraft).toBe(true)

    publish("settings")
    expect(getPublished("settings").fullName).toBe("First")
    expect(documentStatus("settings").hasDraft).toBe(false)

    saveDraft("settings", { ...original, fullName: "Second" })
    publish("settings")
    expect(getPublished("settings").fullName).toBe("Second")

    const [, firstVersion] = listVersions("settings")
    expect(restoreVersion("settings", firstVersion.id)).toBe(true)
    expect(getDraft("settings").fullName).toBe("First")
    expect(getPublished("settings").fullName).toBe("Second")

    discardDraft("settings")
    expect(getDraft("settings").fullName).toBe("Second")
  })

  it("imports only into drafts, and a bad file changes nothing", () => {
    const before = getPublished("home")
    const backup = exportAll()
    const edited = { ...backup, documents: { ...backup.documents, home: { ...backup.documents.home, name: "Imported" } } }
    expect(importAll(edited)).toBe(DOCUMENT_IDS.length)
    expect(getDraft("home").name).toBe("Imported")
    expect(getPublished("home").name).toBe(before.name)

    const bad = { documents: { home: { ...backup.documents.home, name: "Bad" }, settings: { github: "javascript:x" } } }
    expect(() => importAll(bad)).toThrow(ValidationError)
    expect(getDraft("home").name).toBe("Imported")
  })
})

describe("languages", () => {
  it("resolves translated fields and falls back to English when French is empty", () => {
    const settings = localize<SettingsContent>(
      DOCUMENTS.settings.fields,
      { ...getDraft("settings"), location: { en: "Liège, Belgium", fr: "" } },
      "fr"
    )
    expect(settings.location).toBe("Liège, Belgium")

    const releases = localize<ReleasesContent>(DOCUMENTS.releases.fields, DEFAULTS.releases, "fr")
    expect(releases.items[0].type).toBe("Single")
  })
})
