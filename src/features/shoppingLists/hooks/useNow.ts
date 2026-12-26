import { useEffect, useState } from "react"

const TICK_MS = 60 * 1000

export function useNow(): Date {
    const [now, setNow] = useState(() => new Date())

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date()), TICK_MS)
        return () => clearInterval(interval)
    }, [])

    return now
}
