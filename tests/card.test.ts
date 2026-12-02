import { describe, expect, it } from "vitest";

import { NetworkDevicesCard } from "../src/network-devices-card";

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
        ]) {
            expect(() => card.setConfig(config as never)).toThrow("Invalid configuration");
        }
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
