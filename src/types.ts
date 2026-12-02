import type { ScrollIndicatorConfig } from "./fade";
import type { RowStepConfig } from "./rows";

/** A device, by the entity that tells whether it answers. */
export interface DeviceConfig {
    entity: string;
    icon?: string;
    /** A text beside the icon, which widens the tile. */
    label?: string;
    /** The name in the tooltip and the status box, instead of the entity's. */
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

export interface NetworkDevicesCardConfig extends RowStepConfig, ScrollIndicatorConfig {
    type: string;
    title?: string;
    gateways?: GatewayConfig[];
    groups?: GroupConfig[];
}
