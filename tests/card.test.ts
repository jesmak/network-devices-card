import { describe, expect, it } from "vitest";

import { NetworkDevicesCard, drawnScale, lineShare, wrappedLines } from "../src/network-devices-card";

const type = "custom:network-devices-card";

describe("setConfig", () => {
    it("turns down a configuration the card would fail on while drawing", () => {
        const card = new NetworkDevicesCard();
        for (const config of [
            { type, groups: {} },
            { type, groups: [null] },
            { type, groups: [{ devices: [{ icon: "mdi:cctv" }] }] },
            { type, gateways: [{ name: "No id" }] },
            { type, gateways: [{ id: "a", nodes: [{ entity: "x.y", via: "a" }] }] },
            { type, title: 5 },
            { type, hide_scrollbar: "yes" },
        ]) {
            expect(() => card.setConfig(config as never)).toThrow("Invalid configuration");
        }
    });

    it("names the options that are no longer in use", () => {
        expect(() => new NetworkDevicesCard().setConfig({ type, height_mode: "fixed", row_step: "half" } as never)).toThrow(
            "height_mode, row_step",
        );
    });

    it("turns down a layout it doesn't have", () => {
        expect(() => new NetworkDevicesCard().setConfig({ type, layout: "compact" } as never)).toThrow("Invalid layout");
    });

    it("turns down a height lower than its least rows", () => {
        expect(() => new NetworkDevicesCard().setConfig({ type, height: 150 })).toThrow("at least 184");
    });

    it("turns down fewer rows than the card needs", () => {
        expect(() => new NetworkDevicesCard().setConfig({ type, rows: 2 })).toThrow("at least 3");
    });

    it("is one row as a line, and follows its content otherwise", () => {
        const card = new NetworkDevicesCard();
        card.setConfig({ type, layout: "line" });
        expect(card.getGridOptions()).toMatchObject({ rows: 1, min_rows: 1, max_rows: 1 });
        card.setConfig({ type });
        expect(card.getGridOptions()).not.toHaveProperty("rows");
        card.setConfig({ type, rows: 5 });
        expect(card.getGridOptions()).toMatchObject({ rows: 5, min_rows: 3 });
    });

    it("says which via points nowhere", () => {
        expect(() => new NetworkDevicesCard().setConfig({ type, groups: [{ via: "wifi" }] })).toThrow("wifi");
    });

    it("takes a configuration with all of them in order", () => {
        expect(() =>
            new NetworkDevicesCard().setConfig({
                type,
                gateways: [{ id: "router", entity: "binary_sensor.router" }],
                groups: [{ name: "Cameras", via: "router", devices: [{ entity: "binary_sensor.cam", label: "Gate" }] }],
            }),
        ).not.toThrow();
    });
});

describe("wrappedLines", () => {
    it("counts a mesh centred beside a shorter tile as one line", () => {
        expect(
            wrappedLines([
                { top: 77, height: 30 },
                { top: 73, height: 38 },
            ]),
        ).toBe(1);
    });

    it("counts tiles wrapped under each other as lines of their own", () => {
        expect(
            wrappedLines([
                { top: 0, height: 30 },
                { top: 0, height: 30 },
                { top: 36, height: 30 },
                { top: 72, height: 38 },
                { top: 76, height: 30 },
            ]),
        ).toBe(3);
    });

    it("counts no lines without tiles", () => {
        expect(wrappedLines([])).toBe(0);
    });
});

describe("drawnScale", () => {
    const element = (layout: number, drawn: number) => {
        const part = document.createElement("div");
        part.style.width = `${layout}px`;
        Object.defineProperty(part, "offsetWidth", { value: Math.round(layout) });
        part.getBoundingClientRect = () => ({ width: drawn }) as DOMRect;
        document.body.append(part);
        return part;
    };

    it("is 1 at a width of part pixels, and follows a dialog that opens scaled", () => {
        expect(drawnScale(element(341.25, 341.25))).toBe(1);
        expect(drawnScale(element(400, 320))).toBeCloseTo(0.8);
    });
});

describe("lineShare", () => {
    it("shares the room to spare, and takes a few missing pixels from the lines in steps the browser can halve", () => {
        expect(lineShare(21, 7)).toBe(3);
        expect(lineShare(40, 6)).toBe(6.65625);
        expect(lineShare(-2, 7)).toBe(-0.3125);
        expect(lineShare(-2, 7) * 7).toBeLessThanOrEqual(-2);
        expect(lineShare(-21, 7)).toBe(-3);
    });

    it("gives nothing when the lines can't give enough, and without lines", () => {
        expect(lineShare(-21.5, 7)).toBe(0);
        expect(lineShare(-2, 0)).toBe(0);
        expect(lineShare(0, 7)).toBe(0);
    });
});
