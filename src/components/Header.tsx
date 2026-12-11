import React, { useRef } from 'react';
import { useAnnotationStore } from '../store/store';
import { exportToJson } from '../utils/fileUtils';
import { Settings, Upload, Download } from 'lucide-react';
import type { AnnotationItem } from '../types';

export const Header = () => {
    const { data, currentIndex, settings, updateSettings, importData } = useAnnotationStore();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = JSON.parse(event.target?.result as string);
                // 初始化字段
                const formattedData: AnnotationItem[] = json.map((item: any) => ({
                    ...item,
                    status: item.status || 'pending',
                    edited_response: item.edited_response || '',
                    last_modified: item.last_modified || Date.now(),
                }));
                importData(formattedData);
                alert('导入成功！');
            } catch (err) {
                alert('JSON 解析失败，请检查文件格式');
            }
        };
        reader.readAsText(file);
    };

    // Calculate progress percentage
    const progressPercentage = data.length > 0 ? Math.round(((currentIndex + 1) / data.length) * 100) : 0;

    return (
        <header className="h-20 bg-gradient-to-r from-white via-blue-50/30 to-white border-b border-slate-200 flex items-center justify-between px-8 shadow-lg">
            {/* Logo and Title Section */}
            <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-lg">A</span>
                    </div>
                    <div>
                        <h1 className="font-bold text-xl text-slate-800 leading-tight">文本对齐标注平台</h1>
                        <p className="text-xs text-slate-500">LLM Annotation Platform</p>
                    </div>
                </div>

                {/* Progress Indicator */}
                <div className="flex items-center space-x-3 pl-6 border-l border-slate-200">
                    <div className="text-right">
                        <div className="text-sm font-semibold text-slate-700">
                            {data.length > 0 ? currentIndex + 1 : 0} / {data.length}
                        </div>
                        <div className="text-xs text-slate-500">已标注</div>
                    </div>
                    <div className="w-32 h-10 bg-slate-100 rounded-full overflow-hidden border border-slate-200 relative">
                        <div
                            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500 ease-out flex items-center justify-end pr-2"
                            style={{ width: `${progressPercentage}%` }}
                        >
                            {progressPercentage >= 10 && (
                                <span className="text-xs font-semibold text-white">{progressPercentage}%</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Section: Settings and Actions */}
            <div className="flex items-center space-x-6">
                {/* 全局设置区 */}
                <div className="flex items-center space-x-4 pr-6 border-r border-slate-200">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                            <Settings size={16} className="text-slate-600" />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-xs text-slate-500 font-medium">字符阈值</label>
                            <input
                                type="number"
                                className="w-16 border border-slate-200 rounded-lg px-2 py-1 text-center text-sm font-medium text-slate-700 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
                                value={settings.threshold}
                                onChange={(e) => updateSettings({ threshold: Number(e.target.value) })}
                            />
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            id="ignorePrefix"
                            checked={settings.ignorePrefix}
                            onChange={(e) => updateSettings({ ignorePrefix: e.target.checked })}
                            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-400 cursor-pointer"
                        />
                        <label htmlFor="ignorePrefix" className="text-sm text-slate-600 cursor-pointer hover:text-slate-800 transition">
                            忽略序号
                        </label>
                    </div>
                </div>

                {/* 导入导出区 */}
                <div className="flex space-x-3">
                    <input type="file" accept=".json" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center space-x-2 text-sm bg-white hover:bg-slate-50 text-slate-700 px-5 py-2.5 rounded-xl border-2 border-slate-200 transition-all hover:shadow-md hover:border-slate-300 active:scale-95"
                    >
                        <Upload size={16} />
                        <span className="font-medium">导入 JSON</span>
                    </button>
                    <button
                        onClick={() => exportToJson(data)}
                        disabled={data.length === 0}
                        className="flex items-center space-x-2 text-sm bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-white px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                        <Download size={16} />
                        <span className="font-medium">导出结果</span>
                    </button>
                </div>
            </div>
        </header>
    );
};