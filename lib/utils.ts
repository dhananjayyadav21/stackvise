import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCompact(number: number) {
    return new Intl.NumberFormat("en-US", {
        notation: "compact",
        maximumFractionDigits: 1,
    }).format(number);
}

export function formatPercent(number: number) {
    return `${number >= 0 ? "+" : ""}${number.toFixed(2)}%`;
}

export function formatCurrency(number: number, currency: string = "INR") {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: currency,
        maximumFractionDigits: 2,
    }).format(number);
}

export function formatPrice(number: number, currency: string = "INR") {
    return formatCurrency(number, currency);
}
