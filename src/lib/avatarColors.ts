const PERSON_COLOR_CLASSES = ["bg-person-1", "bg-person-2", "bg-person-3"] as const

const hashString = (value: string) => {
    let hash = 0
    for (let i = 0; i < value.length; i++) {
        hash = (hash << 5) - hash + value.charCodeAt(i)
        hash |= 0
    }
    return Math.abs(hash)
}

// By name, so a person has the same color everywhere.
export const getPersonColorClass = (name: string): string =>
    PERSON_COLOR_CLASSES[hashString(name) % PERSON_COLOR_CLASSES.length]
