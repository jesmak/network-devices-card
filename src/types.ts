import type { SizeConfig } from "./list-size";

/** A device, by the entity that tells whether it answers. */
export interface DeviceConfig {
    entity: string;
    icon?: string;
    /** A text beside the icon, which widens the tile. */
    label?: string;
    /** The name in the tooltip, the header's words and the popup, instead of the entity's. */
    name?: string;
    /** The id of the gateway this device is behind, instead of its group's. */
    via?: string;
}

/**
 * A gateway: one device (`entity`), or several (`nodes`) that make it a mesh, up while any of them answers. With both,
 * the gateway's own entity is its first node.
 */
export interface GatewayConfig {
    id: string;
    name?: string;
    entity?: string;
    icon?: string;
    label?: string;
    /** The id of the gateway this one is behind. */
    via?: string;
    nodes?: Omit<DeviceConfig, "via">[];
}

export interface GroupConfig {
    name?: string;
    /** The id of the gateway the group's devices are behind, unless a device says otherwise. */
    via?: string;
    devices?: DeviceConfig[];
}

/** `full` shows every device, `line` is one row that says whether they answer. */
export const LAYOUTS = ["full", "line"] as const;
type Layout = (typeof LAYOUTS)[number];

/** `auto` is the icon of the network's state, `custom` is `icon`, and no icon without one. */
export const ICON_MODES = ["auto", "custom"] as const;
type IconMode = (typeof ICON_MODES)[number];

/** An icon without a mode is the user's own. */
export function iconModeOf(config: Pick<NetworkDevicesCardConfig, "icon_mode" | "icon">): IconMode {
    return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

export interface NetworkDevicesCardConfig extends Omit<SizeConfig, "list_rows"> {
    type: string;
    layout?: Layout;
    title?: string;
    icon_mode?: IconMode | null;
    /** The user's own icon, with `icon_mode: custom`. */
    icon?: string;
    /** Whether the icon takes the colour of the network's state. Left out, it does. */
    icon_color?: boolean;
    /** A held card's list shows only its fading edges, without a scrollbar. */
    hide_scrollbar?: boolean;
    gateways?: GatewayConfig[];
    groups?: GroupConfig[];
}

/** The texts YAML reads as numbers when they look like one, such as a name of 2026 or an id of 1. */
const TEXTS = ["title", "id", "name", "label", "via"];

/** An option, a gateway, a group or a device without its keys left empty, which YAML reads as null, and with its texts as texts. */
function given<T>(item: T): T {
    if (!item || typeof item !== "object" || Array.isArray(item)) return item;
    const kept = Object.entries(item).filter(([, value]) => value !== null);
    return Object.fromEntries(
        kept.map(([key, value]) => [key, TEXTS.includes(key) && typeof value === "number" ? String(value) : value]),
    ) as T;
}

/** The configuration as it is meant, whatever YAML made of it. What isn't a list or an object is left for the card to refuse. */
export function asMeant(config: NetworkDevicesCardConfig): NetworkDevicesCardConfig {
    const each = <T>(items: T[], read: (item: T) => T) => (Array.isArray(items) ? items.map(read) : items);
    const gateway = (item: GatewayConfig) => {
        const read = given(item);
        return read?.nodes ? { ...read, nodes: each(read.nodes, given) } : read;
    };
    const group = (item: GroupConfig) => {
        const read = given(item);
        return read?.devices ? { ...read, devices: each(read.devices, given) } : read;
    };
    const top = given(config);
    if (!top) return top;
    return {
        ...top,
        ...(top.gateways ? { gateways: each(top.gateways, gateway) } : {}),
        ...(top.groups ? { groups: each(top.groups, group) } : {}),
    };
}
