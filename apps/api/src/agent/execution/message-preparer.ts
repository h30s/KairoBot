import { fetchImagePart } from "./abort-and-sanitize.js";

export async function prepareInputMessages(params: {
  historyMessages: Array<any>;
  runRecord: any;
}) {
  const { historyMessages, runRecord } = params;
  const inputMessages: Array<any> = [];

  for (const m of historyMessages) {
    if (m.role === "user") {
      const contentObj = (
        m.content && typeof m.content === "object" ? m.content : {}
      ) as any;
      const textContent =
        typeof m.content === "string"
          ? m.content
          : (contentObj.text ?? contentObj.prompt ?? "");
      const images: string[] = Array.isArray(contentObj.images)
        ? contentObj.images
        : [];
      const attachments: Array<any> = Array.isArray(contentObj.attachments)
        ? contentObj.attachments
        : [];

      let combinedText = textContent;
      if (attachments.length > 0) {
        const docNotes = attachments
          .map(
            (a) =>
              `[Attached document: "${a.name}" (${a.mimeType || "document"})\nURL: ${a.url}\nUse parse_document tool with this URL to extract its text, structure, sheets, slides, or styles]`,
          )
          .join("\n\n");
        combinedText = combinedText
          ? `${combinedText}\n\n${docNotes}`
          : docNotes;
      }

      if (images.length > 0) {
        const parts: Array<any> = [];
        if (combinedText) {
          parts.push({ type: "text", text: combinedText });
        }
        for (const imgUrl of images) {
          parts.push(await fetchImagePart(imgUrl));
        }
        inputMessages.push({
          role: "user",
          content: parts,
        });
      } else {
        inputMessages.push({
          role: "user",
          content:
            combinedText ||
            (typeof m.content === "string"
              ? m.content
              : JSON.stringify(m.content)),
        });
      }
    } else if (m.role === "assistant" || m.role === "system") {
      let textContent = "";
      if (typeof m.content === "string") {
        textContent = m.content;
      } else if (m.content && typeof m.content === "object") {
        textContent =
          (m.content as any).text ??
          (m.content as any).prompt ??
          JSON.stringify(m.content);
      }
      inputMessages.push({
        role: m.role,
        content: textContent,
      });
    }
  }

