import { describe, expect, it, vi } from "vitest";

import { NetworkDevicesCard, drawnScale, lineShare, steadyHeight, wrappedLines } from "../src/network-devices-card";
import { LAYOUTS } from "../src/types";
import type { NetworkDevicesCardConfig } from "../src/types";

const type = "custom:network-devices-card";

describe("setConfig", () => {
    it("turns down a configuration the card would fail on while drawing", () => {
        const card = new NetworkDevicesCard();
        for (const config of [
            null,
            { type, groups: {} },
            { type, groups: [null] },
            { type, groups: [{ devices: [{ icon: "mdi:cctv" }] }] },
            { type, gateways: [{ name: "No id" }] },
            { type, gateways: [{ id: "a", nodes: [{ entity: "x.y", via: "a" }] }] },
            { type, title: ["Network"] },
            { type, hide_scrollbar: "yes" },
            { type, icon: 5 },
            { type, icon_color: "no" },
        ]) {
            expect(() => card.setConfig(config as never)).toThrow("Invalid configuration");
        }
    });

    it("takes a key left empty as left out, and texts YAML reads as numbers as texts", async () => {
        const root = await drawn({ "binary_sensor.a": "on", "binary_sensor.b": "on" }, {
            title: 2026,
            icon: null,
            gateways: [{ id: 1, name: null, entity: "binary_sensor.a", nodes: null }],
            groups: [
                { name: 2, via: 1, devices: [{ entity: "binary_sensor.b", label: 3, icon: null }] },
                { name: "New", devices: null },
            ],
        } as never);
        expect(root.querySelector(".look-title")!.textContent!.trim()).toBe("2026");
        expect(root.querySelectorAll(".tile")).toHaveLength(2);
        expect(root.querySelector(".groups")!.textContent).toMatch(/2[^]*3/);
        const bare = await drawn({}, { title: null, gateways: null, groups: null } as never);
        expect(bare.querySelector(".look-title")!.textContent!.trim()).toBe("Network");
    });

    it("names the options that are no longer in use", () => {
        expect(() => new NetworkDevicesCard().setConfig({ type, height_mode: "fixed", row_step: "half" } as never)).toThrow(
            "height_mode, row_step",
        );
    });

    it("turns down an icon mode it doesn't have", () => {
        expect(() => new NetworkDevicesCard().setConfig({ type, icon_mode: "state" } as never)).toThrow("Invalid icon_mode");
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

async function drawn(states: Record<string, string>, config: Partial<NetworkDevicesCardConfig>): Promise<ShadowRoot> {
    const card = new NetworkDevicesCard();
    card.setConfig({ type, ...config });
    card.hass = {
        locale: { language: "en" },
        callService: async () => undefined,
        states: Object.fromEntries(
            Object.entries(states).map(([entity_id, state]) => [
                entity_id,
                { entity_id, state, last_changed: "2026-03-14T10:00:00+00:00", attributes: { friendly_name: "Porch" } },
            ]),
        ),
    };
    document.body.append(card);
    await card.updateComplete;
    return card.shadowRoot!;
}

const groups = [{ devices: [{ entity: "binary_sensor.a" }, { entity: "binary_sensor.b" }] }];

describe("the icon", () => {
    it("is the state's in its colour, the user's own or none, in both layouts", async () => {
        for (const layout of LAYOUTS) {
            const icon = async (config: Partial<NetworkDevicesCardConfig>, state = "off") => {
                const root = await drawn({ "binary_sensor.a": "on", "binary_sensor.b": state }, { layout, groups, ...config });
                const disc = root.querySelector("ha-card .look-disc");
                return disc && [disc.querySelector("ha-icon")!.getAttribute("icon"), disc.classList.contains("down")];
            };
            expect(await icon({}), layout).toEqual(["mdi:lan-disconnect", true]);
            expect(await icon({}, "on"), layout).toEqual(["mdi:check-network-outline", false]);
            expect(await icon({ icon_color: false }), layout).toEqual(["mdi:lan-disconnect", false]);
            expect(await icon({ icon: "mdi:router-network" }), layout).toEqual(["mdi:router-network", true]);
            expect(await icon({ icon: "mdi:router-network", icon_mode: "auto" }), layout).toEqual(["mdi:lan-disconnect", true]);
            expect(await icon({ icon_mode: "custom" }), layout).toBeNull();
        }
    });
});

describe("a problem", () => {
    const said = (root: ShadowRoot) => [
        root.querySelector(".look-message-words")?.textContent,
        [...root.querySelectorAll(".look-ids div")].map((id) => id.textContent),
        root.querySelector(".look-middle") !== null,
    ];

    it("takes the card's middle when there is nothing else to show, under only its icon and title", async () => {
        for (const layout of LAYOUTS) {
            expect(said(await drawn({}, { layout })), layout).toEqual(["Add the devices in the card's settings", [], true]);
            const root = await drawn({}, { layout, groups });
            expect(said(root), layout).toEqual(["2 entities not found", ["binary_sensor.a", "binary_sensor.b"], true]);
            expect(root.querySelector(".pill, .look-sub, .list"), layout).toBeNull();
        }
        expect((await drawn({}, { title: " ", icon_mode: "custom" })).querySelector(".look-header")).toBeNull();
    });

    it("is told beside the devices that are there, on a line or as an icon", async () => {
        const some = { "binary_sensor.a": "on" };
        const root = await drawn(some, { groups });
        expect(said(root)).toEqual(["Entity not found", ["binary_sensor.b"], false]);
        expect(root.querySelectorAll(".tile")).toHaveLength(1);
        const line = await drawn(some, { groups, layout: "line" });
        expect(line.querySelector(".look-rest-long ha-icon")?.getAttribute("title")).toBe("Entity not found\nbinary_sensor.b");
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

describe("steadyHeight", () => {
    it("follows every growth, and a shrinking only when it is more than the lines are drawn off by", () => {
        expect(steadyHeight(200.02, 200, 8)).toBe(200.02);
        expect(steadyHeight(199.5, 200, 8)).toBe(200);
        expect(steadyHeight(198.9, 200, 8)).toBe(198.9);
    });
});

describe("filling the rows", () => {
    /** The height five lines are drawn at on a page at 75 %, which cuts each half of a line's share to 1/64 px of the screen. */
    const linesHeight = (share: number, line: number) => 5 * (line + (2 * Math.floor((share / 2) * 0.75 * 64)) / 64 / 0.75);

    it.each([
        ["growing its lines", 46.115],
        ["squeezing them", 40.6875],
        ["a hair over what they can give up", 42.615625],
    ])("settles on a zoomed page when %s", async (_, line) => {
        let measures = 0;
        const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(480);
        const box = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
            if (this.classList.contains("list")) return { top: 34, width: 480 } as DOMRect;
            if (!this.classList.contains("groups")) return { top: 0, width: 480 } as DOMRect;
            measures++;
            const style = this.closest("ha-card")!.getAttribute("style") ?? "";
            const share = parseFloat(/--ndc-line-share: ([-\d.]+)px/.exec(style)?.[1] ?? "0");
            return { height: linesHeight(share, line) } as DOMRect;
        });
        try {
            const devices = [1, 2, 3, 4, 5].map((device) => ({ entity: `binary_sensor.device_${device}` }));
            const states = Object.fromEntries(devices.map(({ entity }) => [entity, "on"]));
            const card = (await drawn(states, { groups: [{ devices }] })).host as NetworkDevicesCard;
            card.layout = "grid";
            for (let frame = 0; frame < 30; frame++) await new Promise(requestAnimationFrame);
            expect(measures).toBeGreaterThan(1);
            expect(measures).toBeLessThan(10);
        } finally {
            width.mockRestore();
            box.mockRestore();
        }
    });

    /**
     * The share a card settles on when it has had each of the `counts` of lines in turn, `line` px high and scrolled by
     * `scroll`: on a sections view's automatic rows, or held to `held` px, 34 of them over the list and 16 under it.
     */
    const shareOf = async (counts: number[], { line = 40, held, scroll = 0 }: { line?: number; held?: number; scroll?: number }) => {
        const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(480);
        const tall = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (this: HTMLElement) {
            return this.localName === "ha-card" ? (held ?? 0) : 0;
        });
        const box = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
            if (this.classList.contains("list")) return { top: 34, width: 480 } as DOMRect;
            if (!this.classList.contains("groups")) return { top: 0, width: 480 } as DOMRect;
            const style = this.closest("ha-card")!.getAttribute("style") ?? "";
            const share = parseFloat(/--ndc-line-share: ([-\d.]+)px/.exec(style)?.[1] ?? "0");
            const height = this.querySelectorAll(".tile").length * (line + share);
            return { top: 34 - scroll, bottom: 34 - scroll + height, height } as DOMRect;
        });
        const devices = Array.from({ length: Math.max(...counts) }, (_, index) => ({ entity: `binary_sensor.device_${index}` }));
        const config = (count: number) => ({ height: held, groups: [{ devices: devices.slice(0, count) }] });
        try {
            const root = await drawn(Object.fromEntries(devices.map(({ entity }) => [entity, "on"])), config(counts[0]!));
            const card = root.host as NetworkDevicesCard;
            card.layout = "grid";
            for (const count of counts) {
                card.setConfig({ type, ...config(count) });
                for (let frame = 0; frame < 15; frame++) await new Promise(requestAnimationFrame);
            }
            card.remove();
            return (card as unknown as { share: number }).share;
        } finally {
            [width, tall, box].forEach((spy) => spy.mockRestore());
        }
    };

    it("ends up the same after its lines change as when drawn afresh", async () => {
        const afresh = await shareOf([9], { line: 48.25 });
        expect(await shareOf([8], { line: 48.25 })).toBe(0.5);
        expect(await shareOf([8, 9], { line: 48.25 })).toBe(afresh);
    });

    it("squeezes the lines of a held card only when that is enough, however far they are scrolled", async () => {
        expect(await shareOf([5], { held: 240 })).toBe(-2);
        for (const scroll of [0, 20, 35, 40]) expect(await shareOf([5], { held: 210, scroll }), String(scroll)).toBe(0);
    });
});
