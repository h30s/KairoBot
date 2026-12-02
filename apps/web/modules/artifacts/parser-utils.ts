export interface ParsedArtifact {
  id: string
  type: "html" | "svg" | "mermaid" | "file"
  title: string
  content: string
  mode?: "inline" | "card"
  isStreaming?: boolean
  source?: string
  fileType?: string
  size?: string
  createdAt?: string
  updatedAt?: string
}

export interface ContentSegment {
  id: string
  type: "text" | "artifact"
  text?: string
  artifact?: ParsedArtifact
}

export const ARTIFACT_REGEX =
  /<kairobot-artifact\s+([^>]*?)(?:\/>|>([\s\S]*?)<\/kairobot-artifact>)/gi

export const KNOWN_EXTS = new Set([
  "pdf", "docx", "doc", "pptx", "ppt", "xlsx", "xls", "csv", "txt", "md",
  "json", "html", "js", "ts", "py", "png", "jpg", "jpeg", "webp", "svg",
])

export function parseAttributes(rawAttrs: string = ""): {
  id?: string
  type?: string
  title?: string
  mode?: string
  source?: string
  size?: string
  filetype?: string
  createdat?: string
  updatedat?: string
  [key: string]: string | undefined
} {
  const attrs: Record<string, string> = {}

  const attrRegex = /([a-zA-Z0-9_-]+)=(?:"([^"]*)"|'([^']*)'|{([^}]*)})/g
  let match = attrRegex.exec(rawAttrs)
  while (match !== null) {
    const key = match[1]?.toLowerCase()
    const val = (match[2] ?? match[3] ?? match[4])?.trim()
    if (key && val !== undefined) {
      if (key === "type") {
        const valLower = val.toLowerCase()
        if (valLower === "file") {
          attrs.type = "file"
        } else if (valLower === "html" || valLower === "svg" || valLower === "mermaid") {
          attrs.type = valLower
        } else if (KNOWN_EXTS.has(valLower)) {
          attrs.filetype = valLower
          if (!attrs.type) attrs.type = "file"
        } else if (!attrs.type) {
          attrs.type = val
        } else {
          attrs.filetype = val
        }
      } else {
        attrs[key] = val
      }
    }
    match = attrRegex.exec(rawAttrs)
  }
  return attrs
}

