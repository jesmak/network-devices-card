import { describe, expect, it } from "vitest";
import { centreIcon, glyphOffset } from "../src/glyph";

const viewBox = { x: 0, y: 0, width: 24, height: 24 };

describe("glyphOffset", () => {
    it("moves a glyph drawn low up, and one drawn to the left right", () => {
        expect(glyphOffset({ x: 2, y: 12, width: 20, height: 12 }, viewBox)).toEqual({ x: 0, y: -25 });
        expect(glyphOffset({ x: 0, y: 2, width: 12, height: 20 }, viewBox)).toEqual({ x: 25, y: 0 });
    });

    it("counts from the view box's own corner", () => {
        expect(glyphOffset({ x: -10, y: -10, width: 20, height: 20 }, { x: -12, y: -12, width: 24, height: 24 })).toEqual({ x: 0, y: 0 });
    });
});

describe("centreIcon", () => {
    const iconOf = (svg: unknown) => {
        const inner = { shadowRoot: { querySelector: () => svg } };
        return { shadowRoot: { querySelector: () => inner }, style: { translate: "" } } as unknown as HTMLElement;
    };
    const svgOf = (glyph: unknown) => ({ querySelector: () => glyph, viewBox: { baseVal: viewBox } });

    it("moves an icon by its glyph", () => {
        const icon = iconOf(svgOf({ getBBox: () => ({ x: 2, y: 12, width: 20, height: 12 }) }));
        expect(centreIcon(icon)).toBe(true);
        expect(icon.style.translate).toBe("0% -25%");
    });

    it("leaves an icon alone that isn't loaded, isn't shown or is drawn some other way", () => {
        const unloaded = [
            { shadowRoot: null, style: { translate: "" } } as unknown as HTMLElement,
            { shadowRoot: { querySelector: () => null }, style: { translate: "" } } as unknown as HTMLElement,
            iconOf(null),
            iconOf(svgOf(null)),
            iconOf(svgOf({ getBBox: () => ({ x: 0, y: 0, width: 0, height: 0 }) })),
        ];
        for (const icon of unloaded) {
            expect(centreIcon(icon)).toBe(false);
            expect(icon.style.translate).toBe("");
        }
    });
});
