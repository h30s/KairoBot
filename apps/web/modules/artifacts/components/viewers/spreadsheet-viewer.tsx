"use client"

import { Button } from "@kairobot/ui/components/button"
import { IconDownload, IconFileSpreadsheet } from "@tabler/icons-react"
import * as React from "react"
import { cn } from "@/lib/utils"

export function SpreadsheetViewer({
  source,
  content,
  ext,
  onDownload,
}: {
  source?: string
  content?: string
  ext: string
  onDownload: () => void
}) {
  const [data, setData] = React.useState<any[][]>([])
  const [sheetNames, setSheetNames] = React.useState<string[]>([])
  const [activeSheet, setActiveSheet] = React.useState<string>("")
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let active = true

    async function parseSpreadsheet() {
      setLoading(true)
      setError(null)

      try {
        const XLSX = await import("xlsx")
        let workbook: any = null

        if (source) {
          const res = await fetch(source)
          if (!res.ok)
            throw new Error(`HTTP ${res.status}: Failed to fetch file`)
          const ab = await res.arrayBuffer()
          workbook = XLSX.read(ab, { type: "array" })
        } else if (content) {
          workbook = XLSX.read(content, { type: "string" })
        }

        if (!workbook || !workbook.SheetNames?.length) {
          throw new Error("No sheet data found")
        }

        if (!active) return
        setSheetNames(workbook.SheetNames)
        const firstSheet = workbook.SheetNames[0]
        setActiveSheet(firstSheet)
        const sheet = workbook.Sheets[firstSheet]
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][]
        setData(rows)
        setLoading(false)
      } catch (err: any) {
        if (!active) return
        setError(err?.message || "Failed to parse spreadsheet")
        setLoading(false)
      }
    }

    parseSpreadsheet()

    return () => {
      active = false
    }
  }, [source, content])

