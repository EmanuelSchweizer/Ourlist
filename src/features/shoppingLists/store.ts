import { ListItem, ShoppingList } from '@/types'
import { create } from 'zustand'
import { getAllShoppingLists } from './actions'

interface State {
    shoppingLists: ShoppingList[]
    loading: boolean
    error: string | null
    hasLoaded: boolean
    setShoppingLists: (shoppingLists: ShoppingList[]) => void
    fetchShoppingLists: () => Promise<void>
    addShoppingList: (shoppingList: ShoppingList) => void
    updateShoppingList: (shoppingList: ShoppingList) => void
    removeShoppingList: (id: number) => void

    addListItem: (listId: number, item: ListItem) => void
    updateListItem: (listId: number, item: ListItem) => void
    removeListItem: (listId: number, itemId: number) => void

    isConnected: boolean
    setIsConnected: (isConnected: boolean) => void
}

export const useShoppingListsStore = create<State>()((set) => ({
    loading: false,
    error: null,
    hasLoaded: false,

    //lists
    shoppingLists: [],

    isConnected: false,
    setIsConnected(isConnected) {
        set({ isConnected })
    },

    setShoppingLists(shoppingLists) {
        set({ shoppingLists })
    },
    async fetchShoppingLists() {
        set({ loading: true, error: null })
        const response = await getAllShoppingLists()
        if (response.success) {
            set({ shoppingLists: response.data, loading: false, hasLoaded: true })
        } else {
            set({ error: response.message, loading: false })
        }
    },
    addShoppingList(shoppingList) {
        set((state) => ({ shoppingLists: [...state.shoppingLists, shoppingList] }))
    },
    // The API answers a rename with an empty items array, so the loaded items stay.
    updateShoppingList(shoppingList) {
        set((state) => ({
            shoppingLists: state.shoppingLists.map((list) =>
                list.id === shoppingList.id ? { ...shoppingList, items: list.items } : list
            ),
        }))
    },
    removeShoppingList(id) {
        set((state) => ({
            shoppingLists: state.shoppingLists.filter((list) => list.id !== id),
        }))
    },

    //listItems
    // Idempotent: the same item can arrive twice (REST response and SignalR broadcast), in either order.
    addListItem(listId, item) {
        set((state) => ({
            shoppingLists: state.shoppingLists.map((list) => {
                if (list.id !== listId) return list
                const exists = list.items.some((existing) => existing.id === item.id)
                return {
                    ...list,
                    items: exists
                        ? list.items.map((existing) => (existing.id === item.id ? item : existing))
                        : [...list.items, item],
                }
            }),
        }))
    },
    updateListItem(listId, item) {
        set((state) => ({
            shoppingLists: state.shoppingLists.map((list) =>
                list.id === listId
                    ? {
                        ...list,
                        items: list.items.map((existing) =>
                            existing.id === item.id ? item : existing
                        ),
                    }
                    : list
            ),
        }))
    },
    removeListItem(listId, itemId) {
        set((state) => ({
            shoppingLists: state.shoppingLists.map((list) =>
                list.id === listId
                    ? { ...list, items: list.items.filter((item) => item.id !== itemId) }
                    : list
            ),
        }))
    },


}))