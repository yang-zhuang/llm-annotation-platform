import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AnnotationItem, GlobalSettings } from '../types';

interface AnnotationState {
    data: AnnotationItem[];
    currentIndex: number;
    settings: GlobalSettings;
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
            settings: { threshold: 10, ignorePrefix: true }, // 默认阈值 10

            importData: (items) => set({ data: items, currentIndex: 0 }),

            updateCurrentResponse: (newResponse) => set((state) => {
                const newData = [...state.data];
                if(!newData[state.currentIndex]) return state;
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
                currentIndex: Math.min(state.currentIndex + 1, Math.max(state.data.length - 1, 0))
            })),

            prevItem: () => set((state) => ({
                currentIndex: Math.max(state.currentIndex - 1, 0)
            })),

            markCompleted: () => {
                set((state) => {
                    const newData = [...state.data];
                    if(newData[state.currentIndex]) newData[state.currentIndex].status = 'completed';
                    return { data: newData };
                });
                get().nextItem();
            },

            deleteCurrent: () => {
                set((state) => {
                    const newData =[...state.data];
                    if(newData[state.currentIndex]) newData[state.currentIndex].status = 'deleted';
                    return { data: newData };
                });
                get().nextItem();
            }
        }),
        {
            name: 'annotation-storage',
            partialize: (state) => ({
                data: state.data,
                currentIndex: state.currentIndex,
                settings: state.settings
            }),
        }
    )
);