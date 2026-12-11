/**
 * 标注项类型定义
 */
export interface AnnotationItem {
    id: string;
    prompt: string;
    input_data: string;
    response: string;
    edited_response?: string;
    status?: 'pending' | 'completed' | 'deleted';
    last_modified?: number;
}

/**
 * 全局设置类型定义
 */
export interface GlobalSettings {
    threshold: number;
    ignorePrefix: boolean;
}

/**
 * 校验单行输入是否在模型响应中存在
 */
export const checkLineMatch = (
    lineText: string,
    responseText: string,
    threshold: number,
    ignorePrefix: boolean
) => {
    let cleanedText = lineText.trim();

    if (ignorePrefix) {
        // 匹配: "1." "1、" "- " "一、" 等前缀
        const regex = /^(\d+[\.、]|\-\s?|[一二三四五六七八九十]+、)\s*/;
        cleanedText = cleanedText.replace(regex, '');
    }

    // 如果清理后长度小于等于阈值，则不纳入比对
    if (cleanedText.length <= threshold) {
        return { isTarget: false, isMatched: true };
    }

    // 【优化】去除标点符号和空格后再比对，防止大模型乱改标点导致误报红
    const stripChars = (str: string) => str.replace(/[\s\p{P}]/gu, '');

    const strippedCleanedText = stripChars(cleanedText);
    const strippedResponseText = stripChars(responseText);

    const isMatched = strippedResponseText.includes(strippedCleanedText);

    return { isTarget: true, isMatched };
};