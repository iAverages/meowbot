import { DiscordInteraction } from "./types";

const COLOR_NAMES: Record<string, number> = {
    red: 0xff0000,
    green: 0x00ff00,
    blue: 0x0000ff,
    yellow: 0xffff00,
    cyan: 0x00ffff,
    magenta: 0xff00ff,
    white: 0xffffff,
    black: 0x000000,
    orange: 0xffa500,
    purple: 0x800080,
    pink: 0xffc0cb,
    brown: 0xa52a2a,
    gray: 0x808080,
    grey: 0x808080,
};

export function parseColor(input: string): number | null {
    const trimmed = input.trim().toLowerCase();

    if (COLOR_NAMES[trimmed] !== undefined) {
        return COLOR_NAMES[trimmed];
    }

    if (trimmed.startsWith("#")) {
        const hex = trimmed.slice(1);
        if (/^[0-9a-f]{6}$/i.test(hex)) {
            return parseInt(hex, 16);
        }
        if (/^[0-9a-f]{3}$/i.test(hex)) {
            const expanded = hex
                .split("")
                .map((c) => c + c)
                .join("");
            return parseInt(expanded, 16);
        }
    }

    if (/^[0-9a-f]{6}$/i.test(trimmed)) {
        return parseInt(trimmed, 16);
    }

    if (/^[0-9a-f]{3}$/i.test(trimmed)) {
        const expanded = trimmed
            .split("")
            .map((c) => c + c)
            .join("");
        return parseInt(expanded, 16);
    }

    const rgbMatch = trimmed.match(/^rgb\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/);
    if (rgbMatch) {
        const [, r, g, b] = rgbMatch;
        const red = parseInt(r, 10);
        const green = parseInt(g, 10);
        const blue = parseInt(b, 10);

        if (red >= 0 && red <= 255 && green >= 0 && green <= 255 && blue >= 0 && blue <= 255) {
            return (red << 16) | (green << 8) | blue;
        }
    }

    return null;
}

export function hasAdminPermission(interaction: DiscordInteraction): boolean {
    if (!interaction.member?.permissions) return false;

    const ADMINISTRATOR = BigInt(0x8);
    const memberPermissions = BigInt(interaction.member.permissions);

    return (memberPermissions & ADMINISTRATOR) === ADMINISTRATOR;
}
