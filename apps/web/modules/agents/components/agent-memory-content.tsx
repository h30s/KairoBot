"use client"

import { Button } from "@kairobot/ui/components/button"
import { Input } from "@kairobot/ui/components/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@kairobot/ui/components/input-group"
import { Spinner } from "@kairobot/ui/components/spinner"
import { Textarea } from "@kairobot/ui/components/textarea"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import * as React from "react"
import {
  Check,
  Plus as IconPlus,
  Search as IconSearch,
  Trash2 as IconTrash,
  X,
} from "reicon-react"

import { getApiBaseUrl, getAuthHeaders as getBaseAuthHeaders } from "@/lib/api"

export interface MemoryItem {
  id: string
  agentId: string
  key: string
  content: string
  category: string
  updatedAt: string
}

interface AgentMemoryContentProps {
  agentId: string
  agentName?: string
}

function getAuthHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    ...getBaseAuthHeaders(),
  }
}

export function AgentMemoryContent({
  agentId,
  agentName,
}: AgentMemoryContentProps) {
  const queryClient = useQueryClient()
  const [search, setSearch] = React.useState("")
  const [newKey, setNewKey] = React.useState("")
  const [newContent, setNewContent] = React.useState("")
  const [newCategory, setNewCategory] = React.useState("general")
  const [isAdding, setIsAdding] = React.useState(false)

  const apiBaseUrl = getApiBaseUrl()

  const { data: memories = [], isLoading } = useQuery({
    queryKey: ["memories", agentId, search],
    enabled: Boolean(agentId),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/api/memories`)
      url.searchParams.set("agentId", agentId)
      if (search.trim()) url.searchParams.set("query", search.trim())
      const res = await fetch(url.toString(), {
        headers: getAuthHeaders(),
        credentials: "include",
      })
      if (!res.ok) return []
      const json = await res.json()
      return (json.memories || []) as MemoryItem[]
    },
  })

  const addMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${apiBaseUrl}/api/memories`, {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          agentId,
          key: newKey.trim(),
          content: newContent.trim(),
          category: newCategory.trim() || "general",
        }),
      })
      if (!res.ok) throw new Error("Failed to save memory")
      return res.json()
    },
    onSuccess: () => {
      setNewKey("")
      setNewContent("")
      setNewCategory("general")
      setIsAdding(false)
      queryClient.invalidateQueries({ queryKey: ["memories", agentId] })
    },
  })

