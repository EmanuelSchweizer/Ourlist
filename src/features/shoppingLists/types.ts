//ShoppingLists

export interface AddShoppingList {
    name: string
}

export interface UpdateShoppingList {
    listId: number
    name: string
}

//ListItems

export interface AddListItem {
    listId: number
    name: string
}

export interface UpdateListItem {
    listId: number
    itemId: number
    name?: string
    bought?: boolean
}

export interface DeleteListItem {
    listId: number
    itemId: number
}

//ShareLists

export interface SharedUser {
    id: number,
    name: string,
    email: string
}
export interface SharedUserList {
    listId: number
    sharedUsers: SharedUser[]
}

export interface InviteLink {
    token: string
    expiresAt: Date
}

export interface JoinedList {
    listId: number
}
