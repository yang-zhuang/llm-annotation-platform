import React, { useMemo, useState } from 'react';
import { useAnnotationStore } from '../store/store';
import { checkLineMatch } from '../utils/matchUtils';
import { debounce } from 'lodash-es';
import { ChevronDown, ChevronRight, Copy } from 'lucide-react';
import { HighlightedResponse } from './HighlightedResponse';

export const MainWorkspace = () => {
    const { data, currentIndex, settings, updateCurrentResponse } = useAnnotationStore();
    const currentItem = data[currentIndex];

    const [promptOpen, setPromptOpen] = useState(false);

    const debouncedUpdate = useMemo(
        () => debounce((val: string) => updateCurrentResponse(val), 300),
        [updateCurrentResponse]
    );

    if (!currentItem) {
        return (
            <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
                <div className="text-center space-y-4">
                    <div className="text-6xl">📂</div>
                    <div className="text-slate-600 font-medium">请点击右上角导入包含数据的 JSON 文件</div>
                    <div className="text-sm text-slate-400">支持批量导入标注数据</div>
                </div>
            </div>
        );
    }

    const inputLines = currentItem.input_data.split('\n').filter(l => l.trim() !== '');
    const responseToMatch = currentItem.edited_response || currentItem.response;

    const handleCopy = () => {
        navigator.clipboard.writeText(currentItem.prompt);
        alert('Prompt 已复制到剪贴板');
    };

    // Calculate statistics
    const targetLines = inputLines.filter(line => {
        const { isTarget } = checkLineMatch(line, responseToMatch, settings.threshold, settings.ignorePrefix);
        return isTarget;
    });
    const matchedLines = targetLines.filter(line => {
        const { isMatched } = checkLineMatch(line, responseToMatch, settings.threshold, settings.ignorePrefix);
        return isMatched;
    });

    return (
        <div className="flex-1 overflow-hidden p-8 bg-gradient-to-br from-slate-50 via-white to-slate-50">
            <div className="grid grid-cols-10 gap-8 h-full">

                {/* 第一栏: Prompt */}
                <div className="col-span-2 bg-white rounded-2xl shadow-lg border border-slate-200 flex flex-col overflow-hidden hover:shadow-xl transition-shadow duration-300">
                    <div
                        className="p-4 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 flex justify-between items-center cursor-pointer select-none hover:from-slate-100 hover:to-slate-150 transition-colors"
                        onClick={() => setPromptOpen(!promptOpen)}
                    >
                        <div className="flex items-center font-bold text-slate-700">
                            {promptOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                            <span className="ml-2">提示词</span>
                            <span className="ml-1 text-xs font-normal text-slate-500">(Prompt)</span>
                        </div>
                        <button
                            onClick={(e) => { e.stopPropagation(); handleCopy(); }}
                            className="p-2 hover:bg-slate-200 rounded-lg text-slate-500 transition-all hover:scale-110"
                            title="复制提示词"
                        >
                            <Copy size={16} />
                        </button>
                    </div>
                    <div className={`p-5 overflow-y-auto text-sm text-slate-600 whitespace-pre-wrap leading-relaxed ${promptOpen ? 'block' : 'hidden'}`}>
                        {currentItem.prompt}
                    </div>
                </div>

                {/* 第二栏: 待处理输入 (Input Data) */}
                <div className="col-span-4 bg-white rounded-2xl shadow-lg border border-slate-300 flex flex-col overflow-hidden hover:shadow-xl transition-shadow duration-300">
                    <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100 flex justify-between items-center">
                        <div className="flex items-center space-x-2">
                            <span className="font-bold text-emerald-800">待处理输入</span>
                            <span className="text-xs font-normal text-slate-500">(Input Data)</span>
                        </div>
                        <div className="flex items-center space-x-2 text-xs">
                            <span className="bg-white px-2 py-1 rounded-md border border-emerald-200 text-emerald-700 font-medium">
                                {matchedLines.length}/{targetLines.length} 已匹配
                            </span>
                        </div>
                    </div>
                    <div className="p-5 overflow-y-auto space-y-2 text-sm leading-relaxed flex-1 bg-slate-50/50">
                        {inputLines.map((line, index) => {
                            const { isTarget, isMatched } = checkLineMatch(line, responseToMatch, settings.threshold, settings.ignorePrefix);

                            let rowClass = "p-3 rounded-xl transition-all duration-300 ";
                            if (!isTarget) rowClass += "text-slate-400 bg-transparent italic";
                            else if (isMatched) rowClass += "bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-sm hover:shadow-md hover:scale-[1.01] hover:border-emerald-300";
                            else rowClass += "text-red-900 border-2 border-red-300 animate-breathing-red shadow-md bg-red-50 hover:bg-red-100";

                            return <div key={index} className={rowClass}>{line}</div>;
                        })}
                    </div>
                    {/* Color legend */}
                    <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-center space-x-4 text-xs text-slate-500">
                        <span className="flex items-center space-x-1">
                            <span className="w-3 h-3 bg-emerald-50 border border-emerald-200 rounded"></span>
                            <span>已匹配</span>
                        </span>
                        <span className="flex items-center space-x-1">
                            <span className="w-3 h-3 bg-red-50 border-2 border-red-300 rounded"></span>
                            <span>未匹配</span>
                        </span>
                        <span className="flex items-center space-x-1">
                            <span className="w-3 h-3 bg-transparent border border-slate-300 rounded"></span>
                            <span>忽略项</span>
                        </span>
                    </div>
                </div>

                {/* 第三栏: 模型响应 (Response) - 使用 HighlightedResponse */}
                <div className="col-span-4 bg-white rounded-2xl shadow-lg border border-slate-300 flex flex-col overflow-hidden hover:shadow-xl transition-shadow duration-300">
                    <HighlightedResponse
                        response={currentItem.edited_response || currentItem.response}
                        inputLines={inputLines}
                        settings={settings}
                        onChange={debouncedUpdate}
                    />
                </div>

            </div>
        </div>
    );
};