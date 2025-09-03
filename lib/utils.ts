import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(num: string | number): string {
  const value = typeof num === 'string' ? parseFloat(num) : num
  if (value >= 1e9) {
    return (value / 1e9).toFixed(2) + 'B'
  }
  if (value >= 1e6) {
    return (value / 1e6).toFixed(2) + 'M'
  }
  if (value >= 1e3) {
    return (value / 1e3).toFixed(2) + 'K'
  }
  return value.toFixed(2)
}

export function formatPrice(price: string | number): string {
  const value = typeof price === 'string' ? parseFloat(price) : price
  if (value < 0.01) {
    return value.toFixed(8)
  }
  return value.toFixed(4)
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function getTimeFilter(days: number): number {
  if (days === 0) return 0; // All time
  return Date.now() - (days * 24 * 60 * 60 * 1000);
}