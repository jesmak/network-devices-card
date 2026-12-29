import { describe, expect, it } from "vitest";

import {
    NetworkDevicesCardEditor,
    dropVia,
    freeId,
    moveDevice,
    renameGateway,
    tidyGateway,
    tidyGroup,
    tidyTop,
    topSchema,
} from "../src/editor";
import { typedOnly } from "../src/editor-parts";
import type { GatewayConfig, NetworkDevicesCardConfig } from "../src/types";

const config: NetworkDevicesCardConfig = {
    type: "custom:network-devices-card",
    gateways: [{ id: "router" }, { id: "wifi", via: "router" }],
    groups: [{ via: "wifi", devices: [{ entity: "a.b", via: "router" }, { entity: "c.d" }] }],
};

describe("renameGateway", () => {
    it("takes every via naming the gateway along", () => {
        const renamed = renameGateway({ ...config, gateways: [{ id: "modem" }, config.gateways![1]!] }, 0, "router", "modem");
        expect(renamed.gateways![1]!.via).toBe("modem");
        expect(renamed.groups![0]!.via).toBe("wifi");
        expect(renamed.groups![0]!.devices!.map((device) => device.via)).toEqual(["modem", undefined]);
    });

    it("moves nothing while the new id is empty or another gateway has either id", () => {
        expect(renameGateway(config, 0, "router", "")).toBe(config);
        expect(renameGateway(config, 0, "router", "wifi")).toBe(config);
        const twice = { ...config, gateways: [{ id: "router" }, { id: "router" }] };
        expect(renameGateway(twice, 0, "router", "modem")).toBe(twice);
    });
});

describe("typing a gateway's id", () => {
    it("takes what is behind it along when the new id passes through another gateway's", () => {
        const editor = new NetworkDevicesCardEditor();
        editor.setConfig({
            type: "custom:network-devices-card",
            gateways: [{ id: "wifi" }, { id: "gateway2" }],
            groups: [{ via: "gateway2" }],
        });
        const inner = editor as unknown as {
            setGateway(index: number, value: GatewayConfig): void;
            config: NetworkDevicesCardConfig;
        };
        const vias = ["", "wif", "wifi", "wifi2"].map((id) => {
            inner.setGateway(1, { id });
            return inner.config.groups![0]!.via;
        });
        expect(vias).toEqual(["gateway2", "wif", "wif", "wifi2"]);
    });
});

describe("dropVia", () => {
    it("takes out every via naming a removed gateway", () => {
        const dropped = dropVia(config, "router");
        expect(dropped.gateways![1]).toEqual({ id: "wifi" });
        expect(dropped.groups![0]!.devices![0]).toEqual({ entity: "a.b" });
        expect(dropped.groups![0]!.via).toBe("wifi");
    });
});

describe("tidying and new ids", () => {
    it("leaves out empty fields, empty nodes and an empty list", () => {
        expect(tidyGateway({ id: "wifi", name: "", via: "", nodes: [{ entity: "a.b", label: "" }, { entity: "" }] })).toEqual({
            id: "wifi",
            nodes: [{ entity: "a.b" }],
        });
        expect(tidyGroup({ name: "", via: "", devices: [] })).toEqual({});
    });

    it("gives a new gateway an id nobody has", () => {
        expect(freeId([{ id: "gateway1" }, { id: "gateway3" }], "gateway")).toBe("gateway4");
        expect(freeId([{ id: "router" }, { id: "gateway2" }], "gateway")).toBe("gateway3");
    });
});

describe("the icon's fields", () => {
    const type = "custom:network-devices-card";
    const fields = (config: Partial<NetworkDevicesCardConfig>) =>
        topSchema({ type, ...config }, (key) => key).map((entry) => (entry as { name: string }).name);

    it("ask for an icon only in the custom mode, and for its colour only while there is one", () => {
        expect(fields({})).toEqual(["layout", "title", "icon_mode", "icon_color"]);
        expect(fields({ icon_mode: "custom" })).toEqual(["layout", "title", "icon_mode", "icon"]);
        expect(fields({ icon: "mdi:lan", layout: "line" })).toEqual(["layout", "icon_mode", "icon", "icon_color"]);
    });

    it("leave the defaults out, and the icon with the automatic mode", () => {
        expect(tidyTop({ type, layout: "full", icon_mode: "auto", icon: "mdi:lan", icon_color: true })).toEqual({ type });
        expect(tidyTop({ type, icon_mode: "custom", icon: "", icon_color: false })).toEqual({
            type,
            icon_mode: "custom",
            icon_color: false,
        });
    });
});

describe("typedOnly", () => {
    it("lets only a change of text fields wait for typing to pause", () => {
        expect(typedOnly({ id: "wifi", name: "Wif" }, { id: "wifi", name: "Wi" }, ["id", "name"])).toBe(true);
        expect(typedOnly({ id: "wifi", via: "router" }, { id: "wifi" }, ["id", "name"])).toBe(false);
        expect(typedOnly({ id: "wifi", name: "W", entity: "a.b" }, { id: "wifi" }, ["id", "name"])).toBe(false);
        expect(typedOnly({ id: "wifi" }, { id: "wifi" }, ["id"])).toBe(false);
    });

    it("sees typing in the title past the defaults the form fills in", () => {
        const kept: NetworkDevicesCardConfig = { type: "custom:network-devices-card", title: "Cab" };
        const form = { ...kept, title: "Cabin", layout: "full" } as NetworkDevicesCardConfig;
        expect(typedOnly(tidyTop(form), kept, ["title"])).toBe(true);
        expect(typedOnly(tidyTop({ ...form, layout: "line" }), kept, ["title"])).toBe(false);
    });
});

describe("moveDevice", () => {
    const config: NetworkDevicesCardConfig = {
        type: "custom:network-devices-card",
        groups: [
            { name: "Cameras", via: "wifi", devices: [{ entity: "binary_sensor.gate" }, { entity: "binary_sensor.shed", via: "router" }] },
            { name: "Plugs", devices: [{ entity: "binary_sensor.fridge" }] },
        ],
    };

    it("puts the device at the end of the other group, its own via along", () => {
        expect(moveDevice(config, 0, 1, 1).groups).toEqual([
            { name: "Cameras", via: "wifi", devices: [{ entity: "binary_sensor.gate" }] },
            { name: "Plugs", devices: [{ entity: "binary_sensor.fridge" }, { entity: "binary_sensor.shed", via: "router" }] },
        ]);
    });

    it("leaves a group emptied of devices without the key, as written by hand", () => {
        expect(moveDevice(config, 1, 0, 0).groups?.[1]).toEqual({ name: "Plugs" });
    });

    it("gives a group with no devices its first", () => {
        const moved = moveDevice({ ...config, groups: [...config.groups!, { name: "Empty" }] }, 1, 0, 2);
        expect(moved.groups?.[2]).toEqual({ name: "Empty", devices: [{ entity: "binary_sensor.fridge" }] });
    });

    it("changes nothing for its own group, a device or group that isn't there", () => {
        expect(moveDevice(config, 0, 0, 0)).toBe(config);
        expect(moveDevice(config, 0, 5, 1)).toBe(config);
        expect(moveDevice(config, 0, 0, 7)).toBe(config);
    });
});
