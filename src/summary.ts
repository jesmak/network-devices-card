/** What the card says of its network as a whole: in its header's pill and the line under it, and on the line layout. */
import type { DeviceView, GatewayView, Network } from "./network";

/** The card's overall state, which colours the disc before its title. */
export type Level = "up" | "down" | "unknown";

/**
 * The network in a few facts, the most pressing first: gateways cut off, else the devices that don't answer, else those
 * whose state isn't known, else all is well.
 */
export type Summary =
    | { kind: "cut"; gateways: GatewayView[]; since?: number; unknown: number }
    | { kind: "down"; devices: DeviceView[] }
    | { kind: "unknown"; unknown: number; count: number }
    | { kind: "up"; count: number };

export function summaryOf(network: Network): Summary {
    const { devices, cutOff } = network;
    const unknown = devices.filter((device) => device.status === "unknown").length;
    if (cutOff.length) {
        // A gateway went when the last of its nodes did, and the network when the last gateway did.
        const times = cutOff
            .flatMap((gateway) => gateway.nodes)
            .map((node) => node.since)
            .filter((since): since is number => since !== undefined);
        return { kind: "cut", gateways: cutOff, ...(times.length ? { since: Math.max(...times) } : {}), unknown };
    }
    const down = devices.filter((device) => device.status === "down");
    if (down.length) return { kind: "down", devices: down };
    if (unknown) return { kind: "unknown", unknown, count: devices.length };
    return { kind: "up", count: devices.length };
}

export function levelOf(summary: Summary): Level {
    return summary.kind === "cut" || summary.kind === "down" ? "down" : summary.kind;
}

/** A device by its short name, its label, where several are listed together. */
export function shortName(device: DeviceView): string {
    return device.label || device.name;
}
