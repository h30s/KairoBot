"use client";

import {
  ContextMenu,
  ContextMenuTrigger,
} from "@kairobot/ui/components/context-menu";
import { Blobatar } from "@kairobot/ui/components/ui/blobatar";
import * as React from "react";
import { getAgentColor } from "@/lib/agent-colors";
import type { ParsedArtifact } from "@/modules/artifacts/parser";
import { parseArtifacts } from "@/modules/artifacts/parser";
import type { MessageItem, ReplyTarget } from "../types";
import {
  getMessageAttachments,
  getMessageImages,
  getMessageText,
} from "../utils";
import { MessageActions } from "./message-item/message-actions";
import { MessageContextMenuContent } from "./message-item/message-context-menu";
import { MessagePartsView } from "./message-item/message-parts-view";
import { MessageReactions } from "./message-item/message-reactions";
import { MessageSelectionToolbar } from "./message-item/message-selection-toolbar";
import { useMessageExport } from "./message-item/use-message-export";
import { useMessageReactions } from "./message-item/use-message-reactions";
import { useMessageSelection } from "./message-item/use-message-selection";
import { UserAttachments } from "./message-item/user-attachments";

interface ConversationMessageItemProps {
  message: MessageItem;
  agentName: string;
  onOpenArtifact?: (artifact: ParsedArtifact) => void;
  onReply?: (target: ReplyTarget) => void;
  onReact?: (messageId: string, emoji: string) => void;
  isStreaming?: boolean;
}

export const ConversationMessageItem = React.memo(
  function ConversationMessageItem({
    message,
    agentName,
    onOpenArtifact,
    onReply,
    onReact,
  }: ConversationMessageItemProps) {
    const isUser = message.role === "user";
    const [isContextOpen, setIsContextOpen] = React.useState(false);
    const bubbleRef = React.useRef<HTMLDivElement>(null);
    const agentColor = React.useMemo(
      () => getAgentColor(agentName || "agent"),
      [agentName],
    );

    const text = getMessageText(message.content);
    const images = React.useMemo(
      () => getMessageImages(message.content),
      [message.content],
    );
    const attachments = React.useMemo(
      () => getMessageAttachments(message.content),
      [message.content],
    );

    const { reactions, handleReaction } = useMessageReactions({
      messageId: message.id,
      isUser,
      text,
      metadata: message.metadata,
      onReact,
      bubbleRef,
    });

    const messageParts = React.useMemo(() => {
      if (isUser) {
        return [
          {
            partId: `usr-${message.id}`,
            segments: [
              { id: `usr-${message.id}`, type: "text" as const, text },
            ],
          },
        ];
      }
      return [
        {
          partId: `asst-${message.id}`,
          segments: parseArtifacts(text).segments,
        },
      ];
    }, [isUser, message.id, text]);

    const { copied, shared, handleCopy, handleShare, handleDownload } =
      useMessageExport({
        messageId: message.id,
        role: message.role,
        createdAt: message.createdAt,
        text,
        isUser,
        agentName,
      });

