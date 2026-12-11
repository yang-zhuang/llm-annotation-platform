/**
 * 校验单行输入是否在模型响应中存在
 * @param lineText 当前输入行内容
 * @param responseText 模型响应内容
 * @param threshold 字符数阈值 (N)
 * @param ignorePrefix 是否忽略前缀
 */
export const checkLineMatch = (
    lineText: string,
    responseText: string,
    threshold: number,
    ignorePrefix: boolean
) => {
    let cleanedText = lineText.trim();

    if (ignorePrefix) {
        // 匹配如 "1." "1、" "- " "一、" 等前缀，并去除其后的多余空格
        const regex = /^(\d+[\.、]|\-\s?|[一二三四五六七八九十]+、)\s*/;
        cleanedText = cleanedText.replace(regex, '');
    }

    // 1. 如果清理后长度小于等于阈值，不纳入比对范围（忽略）
    if (cleanedText.length <= threshold) {
        return { isTarget: false, isMatched: true };
    }

    // 2. 判定阶段：判断 response 中是否包含该文本
    const isMatched = responseText.includes(cleanedText);

    return { isTarget: true, isMatched };
};