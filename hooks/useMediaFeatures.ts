"use client"

import { useSyncExternalStore, useEffect, useState } from "react"

/** True when primary input is coarse (touch). SSR: false. */
export function usePointerCoarse(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(pointer: coarse)")
      mq.addEventListener("change", onChange)
      return () => mq.removeEventListener("change", onChange)
    },
    () => window.matchMedia("(pointer: coarse)").matches,
    () => false
  )
}

interface NetworkInformationLike {
  effectiveType?: string
  saveData?: boolean
  addEventListener?: (type: string, listener: () => void) => void
  removeEventListener?: (type: string, listener: () => void) => void
}

interface NavigatorWithNetwork extends Navigator {
  connection?: NetworkInformationLike
}

/** Data-saver / low-data mode when exposed by the browser. */
export function useSaveData(): boolean {
  const [saveData, setSaveData] = useState(false)

  useEffect(() => {
    const nav = navigator as NavigatorWithNetwork
    const c = nav.connection
    if (!c) return

    const read = () => setSaveData(Boolean(c.saveData))
    read()

    const onChange = () => read()
    c.addEventListener?.("change", onChange)
    return () => c.removeEventListener?.("change", onChange)
  }, [])

  return saveData
}
