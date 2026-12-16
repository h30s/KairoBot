export function getMessageText(content: unknown): string {
  if (content === null || content === undefined) return "";
  if (typeof content === "string") return content;
  if (typeof content === "object") {
    const obj = content as Record<string, unknown>;
    if (typeof obj.text === "string") return obj.text;
    if (typeof obj.prompt === "string") return obj.prompt;
    if (Array.isArray(obj.images)) return "";
    return JSON.stringify(obj, null, 2);
  }
  return String(content);
}

export function getMessageImages(content: unknown): string[] {
  if (!content || typeof content !== "object") return [];
  const obj = content as Record<string, unknown>;
  if (Array.isArray(obj.images)) {
    return obj.images.filter((img): img is string => typeof img === "string");
  }
  return [];
}

export interface MessageAttachment {
  url: string;
  path: string;
  name: string;
  mimeType: string;
  sizeBytes?: number;
}

export function getMessageAttachments(content: unknown): MessageAttachment[] {
  if (!content || typeof content !== "object") return [];
  const obj = content as Record<string, unknown>;
  if (Array.isArray(obj.attachments)) {
    return obj.attachments.filter(
      (att): att is MessageAttachment =>
        typeof att === "object" &&
        att !== null &&
        typeof (att as any).url === "string",
    );
  }
  return [];
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatMsgTime(dateVal: string | Date): string {
  try {
    const d = new Date(dateVal);
    const dateStr = d.toLocaleDateString([], {
      month: "short",
      day: "numeric",
    });
    const timeStr = d.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return `${dateStr}, ${timeStr}`;
  } catch {
    return "";
  }
}

export function splitIntoMessageParts(
  text: string,
  minChunkLength = 250,
): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  if (trimmed.length < minChunkLength || !trimmed.includes("\n\n")) {
    return [trimmed];
  }

  const parts: string[] = [];
  const paragraphs = trimmed.split(/\n{2,}/);

  let currentBuffer = "";
  let inCodeBlock = false;
  let inArtifact = false;

  for (const para of paragraphs) {
    const codeBlockCount = (para.match(/```/g) || []).length;
    const hasArtifactStart = /<kairobot-artifact/i.test(para);
    const hasArtifactEnd = /<\/kairobot-artifact>/i.test(para);

    if (codeBlockCount % 2 !== 0) {
      inCodeBlock = !inCodeBlock;
    }
    if (hasArtifactStart && !hasArtifactEnd) {
      inArtifact = true;
    } else if (hasArtifactEnd) {
      inArtifact = false;
    }

    if (currentBuffer) {
      currentBuffer += `\n\n${para}`;
    } else {
      currentBuffer = para;
    }

    if (!inCodeBlock && !inArtifact && currentBuffer.length >= minChunkLength) {
      parts.push(currentBuffer.trim());
      currentBuffer = "";
    }
  }

  if (currentBuffer.trim()) {
    parts.push(currentBuffer.trim());
  }

  return parts.length > 0 ? parts : [trimmed];
}
