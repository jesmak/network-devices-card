import { describe, expect, it } from "vitest";

import type { HassEntity, HomeAssistant } from "../src/hass";
import { networkOf } from "../src/network";
import { levelOf, shortName, summaryOf } from "../src/summary";
import type { NetworkDevicesCardConfig } from "../src/types";

/** Each entity with its state and when it last changed. */
function hass(states: Record<string, [string, string]>): HomeAssistant {
    const entities: Record<string, HassEntity> = Object.fromEntries(
        Object.entries(states).map(([entity_id, [state, last_changed]]) => [
            entity_id,
            { entity_id, state, last_changed, attributes: { friendly_name: entity_id.split(".")[1] } },
        ]),
    );
    return { states: entities, callService: async () => undefined };
}

const config: NetworkDevicesCardConfig = {
    type: "custom:network-devices-card",
    gateways: [{ id: "wifi", name: "Wifi", nodes: [{ entity: "binary_sensor.ap_a" }, { entity: "binary_sensor.ap_b" }] }],
    groups: [{ via: "wifi", devices: [{ entity: "binary_sensor.cam", label: "Gate" }, { entity: "binary_sensor.plug" }] }],
};

const EARLY = "2026-03-14T10:00:00+00:00";
const LATE = "2026-03-14T11:00:00+00:00";

const summary = (states: Record<string, [string, string]>) => summaryOf(networkOf(hass(states), config));

describe("summaryOf", () => {
    it("says all is well when every device answers", () => {
        const result = summary({
            "binary_sensor.ap_a": ["on", EARLY],
            "binary_sensor.ap_b": ["on", EARLY],
            "binary_sensor.cam": ["on", EARLY],
            "binary_sensor.plug": ["on", EARLY],
        });
        expect(result).toEqual({ kind: "up", count: 4 });
        expect(levelOf(result)).toBe("up");
    });

    it("names the devices that don't answer", () => {
        const result = summary({
            "binary_sensor.ap_a": ["on", EARLY],
            "binary_sensor.ap_b": ["off", EARLY],
            "binary_sensor.cam": ["off", LATE],
            "binary_sensor.plug": ["on", EARLY],
        });
        expect(result.kind).toBe("down");
        expect(result.kind === "down" && result.devices.map(shortName)).toEqual(["ap_b", "Gate"]);
        expect(levelOf(result)).toBe("down");
    });

    it("puts a gateway cut off before the devices behind it, gone since its last node went", () => {
        const result = summary({
            "binary_sensor.ap_a": ["off", EARLY],
            "binary_sensor.ap_b": ["unavailable", LATE],
            "binary_sensor.cam": ["off", EARLY],
            "binary_sensor.plug": ["on", EARLY],
        });
        expect(result).toMatchObject({ kind: "cut", since: Date.parse(LATE), unknown: 2 });
        expect(result.kind === "cut" && result.gateways.map((gateway) => gateway.name)).toEqual(["Wifi"]);
    });

    it("puts a device that doesn't answer before one whose state isn't known", () => {
        const result = summary({
            "binary_sensor.ap_a": ["on", EARLY],
            "binary_sensor.ap_b": ["on", EARLY],
            "binary_sensor.cam": ["unknown", EARLY],
            "binary_sensor.plug": ["off", EARLY],
        });
        expect(result.kind).toBe("down");
    });

    it("has nothing unknown behind a gateway cut off with nothing behind it", () => {
        const alone: NetworkDevicesCardConfig = {
            type: "custom:network-devices-card",
            gateways: [{ id: "ap", entity: "binary_sensor.ap" }],
        };
        const result = summaryOf(networkOf(hass({ "binary_sensor.ap": ["off", EARLY] }), alone));
        expect(result).toMatchObject({ kind: "cut", unknown: 0 });
    });

    it("dates the network's loss by the last of the gateways cut off", () => {
        const two: NetworkDevicesCardConfig = {
            type: "custom:network-devices-card",
            gateways: [
                { id: "a", entity: "binary_sensor.a" },
                { id: "b", entity: "binary_sensor.b" },
            ],
        };
        const result = summaryOf(networkOf(hass({ "binary_sensor.a": ["off", EARLY], "binary_sensor.b": ["off", LATE] }), two));
        expect(result).toMatchObject({ kind: "cut", since: Date.parse(LATE) });
    });

    it("counts devices whose state isn't known yet when nothing is down", () => {
        const result = summary({
            "binary_sensor.ap_a": ["on", EARLY],
            "binary_sensor.ap_b": ["on", EARLY],
            "binary_sensor.cam": ["unknown", EARLY],
            "binary_sensor.plug": ["on", EARLY],
        });
        expect(result).toEqual({ kind: "unknown", unknown: 1, count: 4 });
        expect(levelOf(result)).toBe("unknown");
    });
});
