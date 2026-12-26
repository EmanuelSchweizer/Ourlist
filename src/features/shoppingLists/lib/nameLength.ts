export type NameLength = "short" | "medium" | "long"

const MAX_SHORT = 10
const MAX_MEDIUM = 15

/** Rates a list name, so that small screens can shrink its font instead of cutting it off. */
export const getNameLength = (name: string): NameLength => {
    if (name.length <= MAX_SHORT) return "short"
    return name.length <= MAX_MEDIUM ? "medium" : "long"
}
