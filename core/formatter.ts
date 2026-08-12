/**
 * 数值格式化工具函数
 * 统一处理小数点显示，根据数值范围动态调整小数位数
 */

/**
 * 格式化数值的显示
 * @param value 要格式化的数值
 * @param maxDecimals 最大小数位数，默认2位
 * @returns 格式化后的字符串
 */
export function formatNumber(value: number | undefined | null, maxDecimals: number = 2): string {
  if (value === undefined || value === null || isNaN(value)) {
    return '0';
  }

  // 如果是整数，直接返回
  if (Number.isInteger(value)) {
    return value.toString();
  }

  // 如果数值很小或很大，使用科学计数法前的判断
  const absValue = Math.abs(value);

  // 数值过大或过小时保留较少小数
  if (absValue >= 10000 || (absValue < 0.0001 && absValue > 0)) {
    return value.toExponential(2);
  }

  // 检查小数位数
  const str = value.toString();
  if (str.includes('.')) {
    const decimalPart = str.split('.')[1];
    // 如果小数位数超过最大限制，进行四舍五入
    if (decimalPart.length > maxDecimals) {
      return Number(value.toFixed(maxDecimals)).toString();
    }
  }

  return value.toString();
}

/**
 * 智能格式化数值 - 根据数值大小动态选择显示精度
 * @param value 要格式化的数值
 * @returns 格式化后的字符串
 */
export function smartFormatNumber(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) {
    return '0';
  }

  // 整数直接显示
  if (Number.isInteger(value)) {
    return value.toString();
  }

  const absValue = Math.abs(value);

  // 大数值：保留2位小数
  if (absValue >= 1000) {
    return Number(value.toFixed(2)).toString();
  }

  // 中等数值：保留3位小数
  if (absValue >= 1) {
    return Number(value.toFixed(3)).toString();
  }

  // 小数值：保留4位小数
  if (absValue >= 0.001) {
    return Number(value.toFixed(4)).toString();
  }

  // 极小值：使用科学计数法
  return value.toExponential(2);
}

/**
 * 格式化百分比
 */
export function formatPercent(value: number | undefined | null, decimals: number = 1): string {
  if (value === undefined || value === null || isNaN(value)) {
    return '0%';
  }
  return `${Number(value.toFixed(decimals))}%`;
}

/**
 * 格式化时间
 */
export function formatTime(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) {
    return '0 小时';
  }
  return `${smartFormatNumber(value)} 小时`;
}

/**
 * 格式化距离/路程
 */
export function formatDistance(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) {
    return '0 km';
  }
  return `${smartFormatNumber(value)} km`;
}

/**
 * 格式化速度
 */
export function formatSpeed(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) {
    return '0 km/h';
  }
  return `${smartFormatNumber(value)} km/h`;
}
