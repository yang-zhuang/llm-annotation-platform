import React from 'react';
import { useAnnotationStore } from '../store/store';
import { useHotkeys } from 'react-hotkeys-hook';
import { ArrowLeft, ArrowRight, CheckCircle2, Trash2, Keyboard } from 'lucide-react';

export const Footer = () => {
    const { data, currentIndex, nextItem, prevItem, markCompleted, deleteCurrent } = useAnnotationStore();
    const currentItem = data[currentIndex];

    // 绑定快捷键 (PRD 3.3)
    useHotkeys('ctrl+down', () => nextItem(), { preventDefault: true });
    useHotkeys('ctrl+up', () => prevItem(), { preventDefault: true });

    const isCompleted = currentItem?.status === 'completed';
    const canNavigatePrev = currentItem && currentIndex > 0;
    const canNavigateNext = currentItem && currentIndex < data.length - 1;

    return (
        <footer className="h-20 bg-gradient-to-r from-white via-slate-50/30 to-white border-t border-slate-200 flex items-center justify-between px-8 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
            {/* Left: Keyboard Shortcuts Hint */}
            <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                    <Keyboard size={18} className="text-blue-600" />
                </div>
                <div className="flex flex-col">
                    <div className="text-sm text-slate-600 font-medium">快捷键提示</div>
                    <div className="flex items-center space-x-2 text-xs text-slate-500">
                        <kbd className="bg-slate-100 border border-slate-300 rounded px-2 py-0.5 font-mono font-semibold text-slate-700">Ctrl</kbd>
                        <span>+</span>
                        <kbd className="bg-slate-100 border border-slate-300 rounded px-2 py-0.5 font-mono font-semibold text-slate-700">↑/↓</kbd>
                        <span>快速切换</span>
                    </div>
                </div>
            </div>

            {/* Right: Action Buttons */}
            <div className="flex items-center space-x-4">
                {/* Delete Button */}
                <button
                    onClick={deleteCurrent}
                    disabled={!currentItem}
                    className="flex items-center space-x-2 px-5 py-2.5 text-sm text-red-600 bg-red-50 hover:bg-red-100 border-2 border-red-200 rounded-xl transition-all hover:shadow-md active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-red-50"
                >
                    <Trash2 size={16} />
                    <span className="font-medium">删除</span>
                </button>

                {/* Navigation Buttons Group */}
                <div className="flex items-center bg-slate-100 rounded-xl p-1.5 border border-slate-200">
                    <button
                        onClick={prevItem}
                        disabled={!canNavigatePrev}
                        className="flex items-center space-x-2 px-5 py-2 text-sm hover:bg-white hover:shadow-sm rounded-lg transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                    >
                        <ArrowLeft size={16} />
                        <span className="font-medium">上一条</span>
                    </button>
                    <div className="w-px h-6 bg-slate-300 mx-1"></div>
                    <button
                        onClick={nextItem}
                        disabled={!canNavigateNext}
                        className="flex items-center space-x-2 px-5 py-2 text-sm hover:bg-white hover:shadow-sm rounded-lg transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                    >
                        <span className="font-medium">下一条</span>
                        <ArrowRight size={16} />
                    </button>
                </div>

                {/* Complete/Next Button */}
                <button
                    onClick={markCompleted}
                    disabled={!currentItem}
                    className={`flex items-center space-x-2 px-6 py-2.5 text-sm text-white rounded-xl shadow-md hover:shadow-lg transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                        isCompleted
                            ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700'
                            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
                    }`}
                >
                    <CheckCircle2 size={18} />
                    <span className="font-semibold">{isCompleted ? '已完成' : '标记完成 (Next)'}</span>
                </button>
            </div>
        </footer>
    );
};