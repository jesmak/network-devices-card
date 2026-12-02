import { describe, expect, it } from "vitest";

import { dropVia, freeId, renameGateway, tidyGateway, tidyGroup, tidyTop, typedOnly } from "../src/editor";
import type { NetworkDevicesCardConfig } from "../src/types";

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

    it("moves nothing while the new id is empty or another gateway still has the old one", () => {
        expect(renameGateway(config, 0, "router", "")).toBe(config);
        const twice = { ...config, gateways: [{ id: "router" }, { id: "router" }] };
        expect(renameGateway(twice, 0, "router", "modem")).toBe(twice);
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

describe("tidying", () => {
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

describe("typedOnly", () => {
    it("lets only a change of text fields wait for typing to pause", () => {
        expect(typedOnly({ id: "wifi", name: "Wif" }, { id: "wifi", name: "Wi" }, ["id", "name"])).toBe(true);
        expect(typedOnly({ id: "wifi", via: "router" }, { id: "wifi" }, ["id", "name"])).toBe(false);
        expect(typedOnly({ id: "wifi", name: "W", entity: "a.b" }, { id: "wifi" }, ["id", "name"])).toBe(false);
        expect(typedOnly({ id: "wifi" }, { id: "wifi" }, ["id"])).toBe(false);
    });

    it("sees typing in the title past the defaults the form fills in", () => {
        const kept: NetworkDevicesCardConfig = { type: "custom:network-devices-card", title: "Cab" };
        const form = { ...kept, title: "Cabin", row_step: "full", scroll_indicator: "both" } as NetworkDevicesCardConfig;
        expect(typedOnly(tidyTop(form), kept, ["title"])).toBe(true);
        expect(typedOnly(tidyTop({ ...form, row_step: "half" }), kept, ["title"])).toBe(false);
    });
});
