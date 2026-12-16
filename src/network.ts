/** Which devices answer, which don't, and which can't be known because a gateway in front of them doesn't answer. */
import type { HassEntity, HomeAssistant } from "./hass";
import type { DeviceConfig, GatewayConfig, NetworkDevicesCardConfig } from "./types";

/** `unknown` is a device behind a gateway that doesn't answer, or one Home Assistant doesn't know the state of yet. */
export type Status = "up" | "down" | "unknown";

export interface DeviceView {
    /** The device's place on the card, unique among its devices. */
    key: string;
    entity: string;
    icon: string;
    label?: string;
    name: string;
    status: Status;
    /** When its state last changed, in milliseconds. */
    since?: number;
    /** The name of the gateway it is behind. */
    behind?: string;
}

export interface GatewayView {
    id: string;
    name: string;
    nodes: DeviceView[];
    mesh: boolean;
    /** Whether it sits right behind the gateway drawn before it, as one without devices isn't drawn. */
    chained: boolean;
}

export interface GroupView {
    name?: string;
    devices: DeviceView[];
}

export interface Network {
    gateways: GatewayView[];
    groups: GroupView[];
    /** Every device, the gateways' nodes first. */
    devices: DeviceView[];
    /** The gateways that can be reached but don't answer, so everything behind them is unknown. */
    cutOff: GatewayView[];
    /** The entities Home Assistant doesn't have. They are told of on their own, as whether they answer can't be said. */
    missing: string[];
}

/** A configuration fault, as a translation key and the values for its placeholders. */
export interface Fault {
    key: string;
    values?: Record<string, string>;
}

const DEFAULT_ICON = "mdi:lan";

/** A gateway's nodes: its own entity first, then its `nodes`. */
export function nodesOf(gateway: GatewayConfig): Omit<DeviceConfig, "via">[] {
    const own = gateway.entity ? [{ entity: gateway.entity, icon: gateway.icon, label: gateway.label }] : [];
    // A node whose entity isn't picked yet, as the editor adds one, is no node.
    return [...own, ...(gateway.nodes ?? []).filter((node) => node.entity)];
}

/** What is wrong with the gateways and the `via`s pointing at them, if anything. The rest of the shape is checked by the card. */
export function faultOf(config: NetworkDevicesCardConfig): Fault | undefined {
    const gateways = config.gateways ?? [];
    const ids = new Set<string>();
    for (const gateway of gateways) {
        if (ids.has(gateway.id)) return { key: "common.duplicate_gateway", values: { id: gateway.id } };
        ids.add(gateway.id);
    }
    const vias = [
        ...gateways.map((gateway) => gateway.via),
        ...(config.groups ?? []).flatMap((group) => [group.via, ...(group.devices ?? []).map((device) => device.via)]),
    ];
    const unknown = vias.find((via) => via !== undefined && !ids.has(via));
    if (unknown !== undefined) return { key: "common.unknown_via", values: { via: unknown } };
    const byId = new Map(gateways.map((gateway) => [gateway.id, gateway]));
    for (const gateway of gateways) {
        const seen = new Set<string>();
        for (let at: GatewayConfig | undefined = gateway; at?.via !== undefined; at = byId.get(at.via)) {
            if (seen.has(at.id)) return { key: "common.via_loop", values: { id: gateway.id } };
            seen.add(at.id);
        }
    }
    return undefined;
}

/** Whether a device answers by its own entity alone. */
export function ownStatus(entityId: string, state: HassEntity): Status {
    if (state.state === "unavailable") return "down";
    if (state.state === "unknown") return "unknown";
    // Only a connectivity sensor's off and a tracker's away mean gone: a light that is off still answers.
    const domain = entityId.split(".")[0];
    if (domain === "binary_sensor" && state.state === "off") return "down";
    if (domain === "device_tracker" && state.state === "not_home") return "down";
    return "up";
}

/**
 * A device's name, from its entity: the device's own name where it has one, as a tile stands for the whole device and the
 * entity's own name ("Status") says nothing more. An entity without a name is its ID in words, as in Home Assistant.
 */
export function entityName(hass: HomeAssistant, entityId: string): string {
    const state = hass.states[entityId];
    const name =
        (state &&
            (hass.formatEntityName?.(state, [{ type: "device" }]) ||
                hass.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }]))) ||
        state?.attributes.friendly_name;
    return typeof name === "string" && name ? name : entityId.slice(entityId.indexOf(".") + 1).replaceAll("_", " ");
}

/** The card's network as it stands. The configuration is expected to have passed `faultOf`. */
export function networkOf(hass: HomeAssistant, config: NetworkDevicesCardConfig): Network {
    const gateways = config.gateways ?? [];
    const byId = new Map(gateways.map((gateway) => [gateway.id, gateway]));
    const missing = new Set(watchedOf(config).filter((entity) => entity && !hass.states[entity]));
    const there = (gateway: GatewayConfig) => nodesOf(gateway).filter((node) => !missing.has(node.entity));
    const answering = new Map<string, boolean>();
    // A gateway answers while any of its nodes does, or might. One with no nodes, or none that is there, never cuts
    // anything off.
    const answers = (gateway: GatewayConfig) => {
        if (!answering.has(gateway.id)) {
            const nodes = there(gateway);
            answering.set(gateway.id, !nodes.length || nodes.some((node) => ownStatus(node.entity, hass.states[node.entity]!) !== "down"));
        }
        return answering.get(gateway.id)!;
    };
    // Whether what is behind a gateway can be seen: the gateway answers, and so does every one in front of it.
    const open = (id: string | undefined): boolean => {
        const gateway = id === undefined ? undefined : byId.get(id);
        return !gateway || (answers(gateway) && open(gateway.via));
    };
    const name = (gateway: GatewayConfig) => {
        const nodes = nodesOf(gateway);
        return (
            gateway.name ||
            (nodes.length === 1 && (nodes[0]!.name || !missing.has(nodes[0]!.entity))
                ? nodes[0]!.name || entityName(hass, nodes[0]!.entity)
                : gateway.id)
        );
    };
    const device = (key: string, config: Omit<DeviceConfig, "via">, via: string | undefined): DeviceView => {
        const state = hass.states[config.entity]!;
        const since = Date.parse(state.last_changed);
        const icon = config.icon || (typeof state.attributes.icon === "string" ? state.attributes.icon : DEFAULT_ICON);
        const gateway = via === undefined ? undefined : byId.get(via);
        return {
            key,
            entity: config.entity,
            icon,
            ...(config.label ? { label: config.label } : {}),
            name: config.name || entityName(hass, config.entity),
            status: open(via) ? ownStatus(config.entity, state) : "unknown",
            ...(Number.isFinite(since) ? { since } : {}),
            ...(gateway ? { behind: name(gateway) } : {}),
        };
    };
    const gatewayViews = gateways.map((gateway, index) => {
        const nodes = nodesOf(gateway);
        return {
            id: gateway.id,
            name: name(gateway),
            nodes: nodes.flatMap((node, n) => (missing.has(node.entity) ? [] : [device(`g${index}.${n}`, node, gateway.via)])),
            mesh: nodes.length > 1,
            chained:
                gateway.via !== undefined &&
                gateway.via ===
                    gateways
                        .slice(0, index)
                        .reverse()
                        .find((before) => there(before).length)?.id,
        };
    });
    const groups = (config.groups ?? []).map((group, index) => ({
        ...(group.name ? { name: group.name } : {}),
        // A device whose entity isn't there, or isn't picked yet, as the editor adds one, isn't drawn. The others' keys stay.
        devices: (group.devices ?? [])
            .map((entry, n) =>
                entry.entity && !missing.has(entry.entity) ? device(`d${index}.${n}`, entry, entry.via ?? group.via) : undefined,
            )
            .filter((view): view is DeviceView => view !== undefined),
    }));
    return {
        gateways: gatewayViews,
        groups,
        devices: [...gatewayViews.flatMap((gateway) => gateway.nodes), ...groups.flatMap((group) => group.devices)],
        cutOff: gatewayViews.filter((_, index) => open(gateways[index]!.via) && !answers(gateways[index]!)),
        missing: [...missing],
    };
}

/** Every entity the card shows, so it redraws only when one of them changes. */
export function watchedOf(config: NetworkDevicesCardConfig): string[] {
    return [
        ...(config.gateways ?? []).flatMap((gateway) => nodesOf(gateway).map((node) => node.entity)),
        ...(config.groups ?? []).flatMap((group) => (group.devices ?? []).map((device) => device.entity)),
    ];
}
