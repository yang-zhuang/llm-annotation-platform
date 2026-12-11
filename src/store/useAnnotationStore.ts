import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AnnotationItem {
    id: string;
    prompt: string;
    input_data: string;
    response: string;
    edited_response: string;
    status: 'pending' | 'completed' | 'deleted';
    last_modified: number;
}

interface GlobalSettings {
    threshold: number;
    ignorePrefix: boolean;
}

interface AnnotationState {
    data: AnnotationItem[];
    currentIndex: number;
    settings: GlobalSettings;
    // Actions
    importData: (items: AnnotationItem[]) => void;
    updateCurrentResponse: (newResponse: string) => void;
    updateSettings: (settings: Partial<GlobalSettings>) => void;
    nextItem: () => void;
    prevItem: () => void;
    markCompleted: () => void;
    deleteCurrent: () => void;
}

export const useAnnotationStore = create<AnnotationState>()(
    persist(
        (set, get) => ({
            data:[],
            currentIndex: 0,
            settings: { threshold: 50, ignorePrefix: true },

            importData: (items) => set({ data: items, currentIndex: 0 }),

            updateCurrentResponse: (newResponse) => set((state) => {
                const newData = [...state.data];
                newData[state.currentIndex] = {
                    ...newData[state.currentIndex],
                    edited_response: newResponse,
                    last_modified: Date.now(),
                };
                return { data: newData };
            }),

            updateSettings: (newSettings) => set((state) => ({
                settings: { ...state.settings, ...newSettings }
            })),

            nextItem: () => set((state) => ({
                currentIndex: Math.min(state.currentIndex + 1, state.data.length - 1)
            })),

            prevItem: () => set((state) => ({
                currentIndex: Math.max(state.currentIndex - 1, 0)
            })),

            markCompleted: () => {
                set((state) => {
                    const newData =[...state.data];
                    newData[state.currentIndex].status = 'completed';
                    return { data: newData };
                });
                get().nextItem(); // 自动跳转下一条
            },

            deleteCurrent: () => {
                set((state) => {
                    const newData = [...state.data];
                    newData[state.currentIndex].status = 'deleted';
                    return { data: newData };
                });
                get().nextItem();
            }
        }),
        {
            name: 'annotation-storage', // localStorage key
            // 仅持久化这些字段，避免缓存无用状态
            partialize: (state) => ({
                data: state.data,
                currentIndex: state.currentIndex,
                settings: state.settings
            }),
        }
    )
);