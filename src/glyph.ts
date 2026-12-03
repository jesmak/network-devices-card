export interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
}

/** How far a glyph is moved to sit in the middle of its view box, in percent of the box. */
export function glyphOffset(glyph: Box, viewBox: Box): { x: number; y: number } {
    return {
        x: ((viewBox.x + viewBox.width / 2 - glyph.x - glyph.width / 2) / viewBox.width) * 100,
        y: ((viewBox.y + viewBox.height / 2 - glyph.y - glyph.height / 2) / viewBox.height) * 100,
    };
}

/** Centres an icon by its drawn glyph, as many are drawn off the middle. False while the icon hasn't loaded or isn't shown. */
export function centreIcon(icon: HTMLElement): boolean {
    const svg = icon.shadowRoot?.querySelector("ha-svg-icon")?.shadowRoot?.querySelector("svg");
    const glyph = svg?.querySelector("g")?.getBBox?.();
    const viewBox = svg?.viewBox?.baseVal;
    if (!glyph?.width || !viewBox?.width) return false;
    const { x, y } = glyphOffset(glyph, viewBox);
    icon.style.translate = `${x}% ${y}%`;
    return true;
}
