import { describe, expect, it } from "vitest";

import type { HassEntity, HomeAssistant } from "../src/hass";
import { entityName, faultOf, networkOf, ownStatus } from "../src/network";
import type { NetworkDevicesCardConfig } from "../src/types";

const type = "custom:network-devices-card";
const CHANGED = "2026-03-14T10:00:00+00:00";

function hass(states: Record<string, string>): HomeAssistant {
    const entities: Record<string, HassEntity> = Object.fromEntries(
        Object.entries(states).map(([entity_id, state]) => [
            entity_id,
            { entity_id, state, last_changed: CHANGED, attributes: { friendly_name: entity_id.split(".")[1] } },
        ]),
    );
    return { states: entities, callService: async () => undefined };
}

/** A router, a mesh of two behind it, and a group of two behind the mesh. */
const config: NetworkDevicesCardConfig = {
    type,
    gateways: [
        { id: "router", entity: "binary_sensor.router" },
        { id: "wifi", name: "Wifi", via: "router", nodes: [{ entity: "binary_sensor.ap_a" }, { entity: "binary_sensor.ap_b" }] },
    ],
    groups: [
        { name: "Cameras", via: "wifi", devices: [{ entity: "binary_sensor.cam_a" }, { entity: "binary_sensor.cam_b", label: "Gate" }] },
    ],
};

const ALL_UP = {
    "binary_sensor.router": "on",
    "binary_sensor.ap_a": "on",
    "binary_sensor.ap_b": "on",
    "binary_sensor.cam_a": "on",
    "binary_sensor.cam_b": "on",
};

const statuses = (states: Record<string, string>) => networkOf(hass(states), config).devices.map((device) => device.status);

describe("ownStatus", () => {
    it("takes off as down only from a binary sensor, and away only from a tracker", () => {
        const state = (value: string) => ({ entity_id: "x", state: value, last_changed: CHANGED, attributes: {} });
        expect(ownStatus("binary_sensor.ping", state("off"))).toBe("down");
        expect(ownStatus("light.wled", state("off"))).toBe("up");
        expect(ownStatus("device_tracker.phone", state("not_home"))).toBe("down");
        expect(ownStatus("light.wled", state("unavailable"))).toBe("down");
        expect(ownStatus("binary_sensor.ping", state("unknown"))).toBe("unknown");
    });
});

describe("networkOf", () => {
    it("shows every device answering when all do", () => {
        const network = networkOf(hass(ALL_UP), config);
        expect(network.devices.map((device) => device.status)).toEqual(["up", "up", "up", "up", "up"]);
        expect(network.cutOff).toEqual([]);
    });

    it("keeps a mesh open while one of its nodes answers, and judges what is behind it on its own", () => {
        expect(statuses({ ...ALL_UP, "binary_sensor.ap_a": "off", "binary_sensor.cam_a": "off" })).toEqual([
            "up",
            "down",
            "up",
            "down",
            "up",
        ]);
    });

    it("cuts off what is behind a mesh none of whose nodes answer, and names the mesh", () => {
        const states = { ...ALL_UP, "binary_sensor.ap_a": "off", "binary_sensor.ap_b": "unavailable", "binary_sensor.cam_a": "off" };
        const network = networkOf(hass(states), config);
        expect(network.devices.map((device) => device.status)).toEqual(["up", "down", "down", "unknown", "unknown"]);
        expect(network.cutOff.map((gateway) => gateway.name)).toEqual(["Wifi"]);
    });

    it("cuts off everything behind a router that doesn't answer, the mesh's nodes too, and names only the router", () => {
        const network = networkOf(hass({ ...ALL_UP, "binary_sensor.router": "off" }), config);
        expect(network.devices.map((device) => device.status)).toEqual(["down", "unknown", "unknown", "unknown", "unknown"]);
        expect(network.cutOff.map((gateway) => gateway.id)).toEqual(["router"]);
    });

    it("doesn't cut anything off behind a gateway whose state isn't known yet", () => {
        expect(statuses({ ...ALL_UP, "binary_sensor.router": "unknown" })).toEqual(["unknown", "up", "up", "up", "up"]);
    });

    it("lets a device's own via win over its group's", () => {
        const own: NetworkDevicesCardConfig = {
            ...config,
            groups: [{ via: "wifi", devices: [{ entity: "binary_sensor.cam_a", via: "router" }, { entity: "binary_sensor.cam_b" }] }],
        };
        const states = { ...ALL_UP, "binary_sensor.ap_a": "off", "binary_sensor.ap_b": "off" };
        expect(networkOf(hass(states), own).groups[0]!.devices.map((device) => device.status)).toEqual(["up", "unknown"]);
    });

    it("names a gateway of one device by the device, and says which gateway each device is behind", () => {
        const network = networkOf(hass(ALL_UP), config);
        expect(network.gateways.map((gateway) => [gateway.name, gateway.mesh, gateway.chained])).toEqual([
            ["router", false, false],
            ["Wifi", true, true],
        ]);
        expect(network.groups[0]!.devices.map((device) => [device.behind, device.label])).toEqual([
            ["Wifi", undefined],
            ["Wifi", "Gate"],
        ]);
        expect(network.devices[0]!.since).toBe(Date.parse(CHANGED));
    });

    it("counts a gateway's own entity as its first node", () => {
        const mixed: NetworkDevicesCardConfig = {
            type,
            gateways: [{ id: "mesh", entity: "binary_sensor.ap_a", nodes: [{ entity: "binary_sensor.ap_b" }] }],
        };
        const network = networkOf(hass(ALL_UP), mixed);
        expect(network.gateways[0]!.nodes.map((node) => node.entity)).toEqual(["binary_sensor.ap_a", "binary_sensor.ap_b"]);
        expect(network.gateways[0]!.mesh).toBe(true);
    });
});

describe("faultOf", () => {
    it("finds a via that names no gateway, two gateways of one id and a gateway behind itself", () => {
        expect(faultOf({ type, groups: [{ via: "nope", devices: [] }] })).toEqual({ key: "common.unknown_via", values: { via: "nope" } });
        expect(faultOf({ type, groups: [{ devices: [{ entity: "x.y", via: "nope" }] }] })?.key).toBe("common.unknown_via");
        expect(faultOf({ type, gateways: [{ id: "a" }, { id: "a" }] })?.key).toBe("common.duplicate_gateway");
        expect(
            faultOf({
                type,
                gateways: [
                    { id: "a", via: "b" },
                    { id: "b", via: "a" },
                ],
            })?.key,
        ).toBe("common.via_loop");
        expect(faultOf({ type, gateways: [{ id: "a", via: "a" }] })?.key).toBe("common.via_loop");
    });

    it("finds nothing wrong with a chain of gateways", () => {
        expect(faultOf(config)).toBeUndefined();
    });
});

describe("entityName", () => {
    it("takes the device's name alone, and the entity's own only for an entity without a device", () => {
        const base = hass({ "binary_sensor.plug_status": "on", "binary_sensor.loose": "on" });
        const names: Record<string, [string, string]> = {
            "binary_sensor.plug_status": ["Kitchen plug", "Status"],
            "binary_sensor.loose": ["", "Loose"],
        };
        base.formatEntityName = (state, parts) =>
            parts
                .map((part) => (part.type === "device" ? names[state.entity_id]![0] : names[state.entity_id]![1]))
                .filter(Boolean)
                .join(" ");
        expect(entityName(base, "binary_sensor.plug_status")).toBe("Kitchen plug");
        expect(entityName(base, "binary_sensor.loose")).toBe("Loose");
        expect(entityName(base, "binary_sensor.missing")).toBe("missing");
    });
});

describe("chained", () => {
    it("draws an arrow to the gateway drawn before, skipping one without devices", () => {
        const skipping: NetworkDevicesCardConfig = {
            type,
            gateways: [
                { id: "router", entity: "binary_sensor.router" },
                { id: "empty" },
                { id: "ap", entity: "binary_sensor.ap_a", via: "router" },
            ],
        };
        expect(networkOf(hass(ALL_UP), skipping).gateways.map((gateway) => gateway.chained)).toEqual([false, false, true]);
    });
});

describe("an entity Home Assistant doesn't have", () => {
    it("has no tile, is told of once, and neither counts as down nor cuts anything off", () => {
        const rest = { "binary_sensor.ap_b": "on", "binary_sensor.cam_b": "on" };
        const twice = { ...config, groups: [...config.groups!, { devices: [{ entity: "binary_sensor.cam_a" }, { entity: "" }] }] };
        const network = networkOf(hass(rest), twice);
        expect(network.devices.map((device) => [device.key, device.status])).toEqual([
            ["g1.1", "up"],
            ["d0.1", "up"],
        ]);
        expect(network.missing).toEqual(["binary_sensor.router", "binary_sensor.ap_a", "binary_sensor.cam_a"]);
        expect(network.cutOff).toEqual([]);
        // The mesh keeps its name, and there is no arrow from a gateway that isn't drawn.
        expect(network.gateways.map((gateway) => [gateway.name, gateway.mesh, gateway.chained])).toEqual([
            ["router", false, false],
            ["Wifi", true, false],
        ]);
    });
});

describe("a device whose entity isn't picked yet", () => {
    it("isn't drawn, and the devices after it keep their keys", () => {
        const network = networkOf(hass({ "binary_sensor.a": "on", "binary_sensor.b": "on" }), {
            type,
            gateways: [{ id: "mesh", nodes: [{ entity: "binary_sensor.a" }, { entity: "" }] }],
            groups: [{ devices: [{ entity: "" }, { entity: "binary_sensor.b" }] }],
        });
        expect(network.gateways[0]!.nodes.map((node) => node.entity)).toEqual(["binary_sensor.a"]);
        expect(network.groups[0]!.devices.map((device) => device.key)).toEqual(["d0.1"]);
        expect(network.devices.every((device) => device.status === "up")).toBe(true);
    });
});
