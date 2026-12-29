/**
 * The card's visual editor: its layout, title and icon, then the gateways and the groups, each opening its own settings under
 * it. The rows or height a card is held to where there is no layout tab, and hiding the scrollbar, are set in YAML only.
 */
import { LitElement, css, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { dropdown, editorList, editorListStyle, editorTools, helperOf, layoutField, Typing, typedOnly } from "./editor-parts";
import type { ItemRow } from "./editor-parts";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { entityName, nodesOf } from "./network";
import { ICON_MODES, LAYOUTS, asMeant, iconModeOf } from "./types";
import type { DeviceConfig, GatewayConfig, GroupConfig, NetworkDevicesCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

type Kind = "gateway" | "group";

/** A choice of the gateways a gateway, a group or a device can be behind, leaving out `except`. */
function viaSelector(gateways: GatewayConfig[], except?: string): Record<string, unknown> {
    const ids = gateways.map((gateway) => gateway.id).filter((id) => id && id !== except);
    return { select: { mode: "dropdown", options: [{ value: "", label: "–" }, ...ids.map((id) => ({ value: id, label: id }))] } };
}

/** A mesh node's fields, in the gateway's list of nodes. */
function nodeFields(text: (key: string) => string): Record<string, unknown> {
    return {
        entity: { label: text("editor.entity"), required: true, selector: { entity: {} } },
        icon: { label: text("editor.icon"), selector: { icon: {} } },
        label: { label: text("editor.label"), description: text("editor.label_helper"), selector: { text: {} } },
        name: { label: text("editor.device_name"), description: text("editor.device_name_helper"), selector: { text: {} } },
    };
}

function deviceSchema(gateways: GatewayConfig[]): unknown[] {
    return [
        { name: "entity", required: true, selector: { entity: {} } },
        { name: "icon", selector: { icon: {} } },
        { name: "label", selector: { text: {} } },
        { name: "name", selector: { text: {} } },
        { name: "via", selector: viaSelector(gateways) },
    ];
}

/** The card's own icon has texts of its own, as a gateway's or a device's icon left empty is the default one. */
const TOP_TEXTS: Record<string, string> = { icon: "card_icon" };

/** A device's fields share their texts with a gateway's, except these. */
const DEVICE_TEXTS: Record<string, string> = { name: "device_name", via: "device_via" };

function gatewaySchema(gateways: GatewayConfig[], index: number, text: (key: string) => string): unknown[] {
    return [
        { name: "id", required: true, selector: { text: {} } },
        { name: "name", selector: { text: {} } },
        { name: "via", selector: viaSelector(gateways, gateways[index]?.id) },
        { name: "entity", selector: { entity: {} } },
        { name: "icon", selector: { icon: {} } },
        { name: "label", selector: { text: {} } },
        { name: "nodes", selector: { object: { multiple: true, label_field: "entity", fields: nodeFields(text) } } },
    ];
}

/** The group's own fields. Its devices are a list of their own under them, so each can be moved to another group. */
function groupSchema(gateways: GatewayConfig[]): unknown[] {
    return [
        { name: "group_name", selector: { text: {} } },
        { name: "group_via", selector: viaSelector(gateways) },
    ];
}

/** The layout, the title on a layout that has one, and the icon, whose colour is asked only while there is one. */
export function topSchema(config: NetworkDevicesCardConfig, text: (key: string) => string): unknown[] {
    const custom = iconModeOf(config) === "custom";
    return [
        layoutField(LAYOUTS, text),
        ...(config.layout === "line" ? [] : [{ name: "title", selector: { text: {} } }]),
        dropdown("icon_mode", ICON_MODES, text),
        ...(custom ? [{ name: "icon", selector: { icon: {} } }] : []),
        ...(custom && !config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }]),
    ];
}

const empty = (value: unknown) =>
    value === undefined || value === null || String(value).trim() === "" || (Array.isArray(value) && value.length === 0);

/** An object with its empty fields left out. */
function tidy<T extends object>(value: T): T {
    return Object.fromEntries(Object.entries(value).filter(([, field]) => !empty(field))) as T;
}

/** A gateway with its empty fields and empty node fields left out, the id first, as it reads in YAML. */
export function tidyGateway(gateway: GatewayConfig): GatewayConfig {
    const { id, nodes, ...rest } = tidy(gateway);
    const kept = (nodes ?? []).map(tidy).filter((node) => Object.keys(node).length > 0);
    return { id: id ?? "", ...rest, ...(kept.length ? { nodes: kept } : {}) };
}

/** A group with its empty fields and empty device fields left out. */
export function tidyGroup(group: GroupConfig): GroupConfig {
    const { devices, ...rest } = tidy(group);
    const kept = (devices ?? []).map(tidy).filter((device) => Object.keys(device).length > 0);
    return { ...rest, ...(kept.length ? { devices: kept } : {}) };
}

/** Whether a gateway other than the one at `index` has the id. */
function idTaken(gateways: GatewayConfig[], index: number, id: string): boolean {
    return gateways.some((gateway, i) => i !== index && gateway.id === id);
}

/**
 * The configuration with every `via` naming a gateway renamed from `from` following it to `to`. Nothing moves while the
 * new id is empty, or while another gateway has either id.
 */
export function renameGateway(
    config: NetworkDevicesCardConfig,
    index: number,
    from: string | undefined,
    to: string,
): NetworkDevicesCardConfig {
    const gateways = config.gateways ?? [];
    if (!from || !to || from === to || idTaken(gateways, index, from) || idTaken(gateways, index, to)) return config;
    const follow = <T extends { via?: string }>(item: T): T => (item.via === from ? { ...item, via: to } : item);
    return {
        ...config,
        gateways: gateways.map(follow),
        ...(config.groups
            ? {
                  groups: config.groups.map((group) => ({
                      ...follow(group),
                      ...(group.devices ? { devices: group.devices.map(follow) } : {}),
                  })),
              }
            : {}),
    };
}

/** The configuration with every `via` that is `id` taken out. */
export function dropVia(config: NetworkDevicesCardConfig, id: string): NetworkDevicesCardConfig {
    const drop = <T extends { via?: string }>(item: T): T => {
        if (item.via !== id) return item;
        const rest = { ...item };
        delete rest.via;
        return rest;
    };
    return {
        ...config,
        ...(config.gateways ? { gateways: config.gateways.map(drop) } : {}),
        ...(config.groups
            ? { groups: config.groups.map((group) => ({ ...drop(group), ...(group.devices ? { devices: group.devices.map(drop) } : {}) })) }
            : {}),
    };
}

/** The configuration with a group's device moved to the end of another group, its own `via` along with it. */
export function moveDevice(config: NetworkDevicesCardConfig, from: number, index: number, to: number): NetworkDevicesCardConfig {
    const groups = config.groups ?? [];
    const device = groups[from]?.devices?.[index];
    if (!device || from === to || !groups[to]) return config;
    return {
        ...config,
        groups: groups.map((group, i) => {
            if (i === from) {
                const devices = (group.devices ?? []).filter((_, d) => d !== index);
                const rest = { ...group };
                delete rest.devices;
                return devices.length ? { ...rest, devices } : rest;
            }
            return i === to ? { ...group, devices: [...(group.devices ?? []), device] } : group;
        }),
    };
}

/** The card's own settings without the defaults the forms fill in, as the configuration keeps them. */
export function tidyTop(value: NetworkDevicesCardConfig): NetworkDevicesCardConfig {
    const config = { ...value };
    if (config.layout === LAYOUTS[0]) delete config.layout;
    // The card's own icon needs no icon, and an icon kept in the YAML would turn the mode back.
    if (config.icon_mode === ICON_MODES[0]) {
        delete config.icon_mode;
        delete config.icon;
    }
    if (!config.icon) delete config.icon;
    if (config.icon_color !== false) delete config.icon_color;
    return config;
}

/** An id for a new gateway that no other gateway has. */
export function freeId(gateways: GatewayConfig[], base: string): string {
    const taken = new Set(gateways.map((gateway) => gateway.id));
    let number = gateways.length + 1;
    while (taken.has(`${base}${number}`)) number += 1;
    return `${base}${number}`;
}

@customElement("network-devices-card-editor")
export class NetworkDevicesCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: NetworkDevicesCardConfig = { type: "custom:network-devices-card" };
    /** The gateway or group whose settings are open, one at a time. */
    @state() private open?: { kind: Kind; index: number };
    /** The open group's device whose settings are open. */
    @state() private openDevice?: number;
    /** The group picked for each of the open group's devices to move to, by the device's place in it. */
    @state() private targets: Record<number, number> = {};
    /**
     * Each gateway's last id that wasn't empty or another gateway's, so what is behind it follows it through an id typed
     * over from scratch, and through another's id on the way to a longer one.
     */
    private gatewayIds = new Map<number, string>();
    private typing = new Typing(this, () => this.send());

    public setConfig(config: NetworkDevicesCardConfig): void {
        this.config = asMeant(config);
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        const form = (schema: unknown[]) =>
            html`<ha-form
                .hass=${this.hass}
                .data=${{
                    ...this.config,
                    layout: this.config.layout ?? LAYOUTS[0],
                    icon_mode: iconModeOf(this.config),
                    icon_color: this.config.icon_color ?? true,
                }}
                .schema=${schema}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${TOP_TEXTS[entry.name] ?? entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(TOP_TEXTS[entry.name] ?? entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
        const schema = topSchema(this.config, (key) => this.text(key));
        return html`${form(schema)} ${this.list("gateway")} ${this.list("group")}`;
    }

    private items(kind: Kind): (GatewayConfig | GroupConfig)[] {
        return (kind === "gateway" ? this.config.gateways : this.config.groups) ?? [];
    }

    /** The gateways or the groups, each a row that opens its settings under it. */
    private list(kind: Kind): TemplateResult {
        const items = this.items(kind);
        const row = (item: GatewayConfig | GroupConfig, index: number): ItemRow => {
            const open = this.open?.kind === kind && this.open.index === index;
            const [icon, title, sub] =
                kind === "gateway" ? this.gatewayRow(item as GatewayConfig) : this.groupRow(item as GroupConfig, index);
            return {
                icon,
                title,
                sub,
                open,
                toggle: () => this.openItem(open ? undefined : { kind, index }),
                tools: editorTools(
                    index,
                    items.length,
                    this.toolTexts(),
                    (by) => this.moveItem(kind, index, by),
                    () => this.removeItem(kind, index),
                ),
                form: () => this.itemForm(kind, index),
            };
        };
        return editorList(
            items.map(row),
            { heading: this.text(`editor.${kind}s`), none: this.text(`editor.${kind}s_none`), add: this.text(`editor.${kind}_add`) },
            () => this.addItem(kind),
        );
    }

    private toolTexts() {
        return { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") };
    }

    private gatewayRow(gateway: GatewayConfig): [string, string, string] {
        const nodes = nodesOf(gateway).length;
        const parts = [
            nodes > 1 ? this.text("editor.mesh").replace("{count}", String(nodes)) : "",
            gateway.via ? this.text("editor.behind").replace("{name}", gateway.via) : "",
        ];
        return [
            nodes > 1 ? "mdi:access-point-network" : gateway.icon || "mdi:router-network",
            gateway.name || gateway.id || this.text("editor.gateway_new"),
            parts.filter(Boolean).join(" · "),
        ];
    }

    private groupRow(group: GroupConfig, index: number): [string, string, string] {
        const count = (group.devices ?? []).length;
        const parts = [
            this.text(count === 1 ? "editor.devices_one" : "editor.devices_other").replace("{count}", String(count)),
            group.via ? this.text("editor.behind").replace("{name}", group.via) : "",
        ];
        return ["mdi:folder-network-outline", this.groupName(group, index), parts.filter(Boolean).join(" · ")];
    }

    private groupName(group: GroupConfig, index: number): string {
        return group.name || this.text("editor.group_unnamed").replace("{number}", String(index + 1));
    }

    /** A group's devices, each a row that opens its settings under it and ends in a choice of group to move it to. */
    private deviceList(group: number): TemplateResult {
        const groups = this.config.groups ?? [];
        const devices = groups[group]?.devices ?? [];
        const row = (device: DeviceConfig, index: number): ItemRow => {
            const open = this.openDevice === index;
            const target = this.targets[index] ?? group;
            const state = device.entity ? this.hass?.states[device.entity] : undefined;
            const title = device.name || device.label || (device.entity && this.hass ? entityName(this.hass, device.entity) : "");
            return {
                icon: device.icon || (state?.attributes.icon as string | undefined) || "mdi:lan",
                title: title || this.text("editor.device_new"),
                sub: device.entity,
                open,
                toggle: () => (this.openDevice = open ? undefined : index),
                tools: html`<select
                        class="move-to"
                        aria-label=${this.text("editor.device_group")}
                        title=${this.text("editor.device_group")}
                        @change=${(event: Event) =>
                            (this.targets = { ...this.targets, [index]: Number((event.target as HTMLSelectElement).value) })}
                    >
                        ${groups.map((item, i) => html`<option value=${i} .selected=${i === target}>${this.groupName(item, i)}</option>`)}
                    </select>
                    <button
                        class="editor-act"
                        title=${this.text("editor.move_to_group")}
                        ?disabled=${target === group}
                        @click=${() => this.moveDeviceTo(group, index, target)}
                    >
                        <ha-icon icon="mdi:folder-move-outline"></ha-icon>
                    </button>`,
                form: () => this.deviceForm(group, index, devices.length),
            };
        };
        return editorList(
            devices.map(row),
            { heading: this.text("editor.devices"), none: this.text("editor.devices_none"), add: this.text("editor.device_add") },
            () => this.addDevice(group),
            { nested: true },
        );
    }

    private deviceForm(group: number, index: number, count: number): TemplateResult {
        const device = this.config.groups?.[group]?.devices?.[index];
        return html`<ha-form
                .hass=${this.hass}
                .data=${{ via: "", ...device }}
                .schema=${deviceSchema(this.config.gateways ?? [])}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${DEVICE_TEXTS[entry.name] ?? entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) =>
                    entry.name === "entity" ? undefined : this.helper(DEVICE_TEXTS[entry.name] ?? entry.name)}
                @value-changed=${(event: CustomEvent<{ value: DeviceConfig }>) => this.setDevice(group, index, event.detail.value)}
            ></ha-form>
            <div class="tools">
                ${editorTools(
                    index,
                    count,
                    this.toolTexts(),
                    (by) => this.moveDeviceBy(group, index, by),
                    () => this.removeDevice(group, index),
                )}
            </div>`;
    }

    /** Opens a gateway or a group, or closes the one open, with none of a group's devices open or picked to move. */
    private openItem(open: { kind: Kind; index: number } | undefined): void {
        this.open = open;
        this.resetDevices();
    }

    private resetDevices(): void {
        this.openDevice = undefined;
        this.targets = {};
    }

    private withDevices(group: number, devices: DeviceConfig[]): NetworkDevicesCardConfig {
        const groups = [...(this.config.groups ?? [])];
        const rest = { ...groups[group] };
        delete rest.devices;
        groups[group] = devices.length ? { ...rest, devices } : rest;
        return { ...this.config, groups };
    }

    private setDevice(group: number, index: number, value: DeviceConfig): void {
        const devices = [...(this.config.groups?.[group]?.devices ?? [])];
        const before = devices[index];
        // The entity stays, empty too, so a device whose entity isn't picked yet keeps its place.
        const { entity, ...rest } = value;
        devices[index] = { entity: entity ?? "", ...tidy(rest) };
        this.commit(this.withDevices(group, devices), typedOnly(devices[index], before, ["label", "name"]));
    }

    private moveDeviceTo(group: number, index: number, target: number): void {
        this.resetDevices();
        this.commit(moveDevice(this.config, group, index, target));
    }

    private moveDeviceBy(group: number, index: number, by: number): void {
        const devices = [...(this.config.groups?.[group]?.devices ?? [])];
        const target = index + by;
        if (target < 0 || target >= devices.length) return;
        [devices[index], devices[target]] = [devices[target]!, devices[index]!];
        this.targets = {};
        this.openDevice = target;
        this.commit(this.withDevices(group, devices));
    }

    private removeDevice(group: number, index: number): void {
        this.resetDevices();
        this.commit(
            this.withDevices(
                group,
                (this.config.groups?.[group]?.devices ?? []).filter((_, i) => i !== index),
            ),
        );
    }

    private addDevice(group: number): void {
        const devices = [...(this.config.groups?.[group]?.devices ?? []), { entity: "" }];
        this.targets = {};
        this.openDevice = devices.length - 1;
        this.commit(this.withDevices(group, devices));
    }

    private itemForm(kind: Kind, index: number): TemplateResult {
        const gateways = this.config.gateways ?? [];
        const text = (key: string) => this.text(key);
        // The group's name and via are `group_name` and `group_via` in the form, so their texts differ from a gateway's.
        const data =
            kind === "gateway"
                ? { via: "", ...gateways[index] }
                : (({ name, via }: GroupConfig) => ({ group_via: via ?? "", group_name: name }))(this.config.groups![index]!);
        return html`<ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${kind === "gateway" ? gatewaySchema(gateways, index, text) : groupSchema(gateways)}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${(event: CustomEvent<{ value: Record<string, unknown> }>) =>
                    kind === "gateway"
                        ? this.setGateway(index, event.detail.value as unknown as GatewayConfig)
                        : this.setGroup(index, event.detail.value)}
            ></ha-form>
            ${kind === "group" ? this.deviceList(index) : nothing}`;
    }

    /** Writes a gateway's settings. One whose id changes takes everything behind it along, as they name it. */
    private setGateway(index: number, value: GatewayConfig): void {
        const gateways = [...(this.config.gateways ?? [])];
        const before = gateways[index]?.id;
        if (before && !idTaken(gateways, index, before)) this.gatewayIds.set(index, before);
        const after = tidyGateway(value);
        gateways[index] = after;
        this.commit(
            renameGateway({ ...this.config, gateways }, index, this.gatewayIds.get(index), after.id),
            typedOnly(gateways[index], this.config.gateways?.[index], ["id", "name", "label"]),
        );
    }

    private setGroup(index: number, value: Record<string, unknown>): void {
        const { group_name: name, group_via: via } = value;
        const groups = [...(this.config.groups ?? [])];
        groups[index] = tidyGroup({ name, via, devices: groups[index]?.devices } as GroupConfig);
        this.commit({ ...this.config, groups }, typedOnly(groups[index], this.config.groups?.[index], ["name"]));
    }

    private moveItem(kind: Kind, index: number, by: number): void {
        const items = [...this.items(kind)];
        const target = index + by;
        if (target < 0 || target >= items.length) return;
        [items[index], items[target]] = [items[target]!, items[index]!];
        this.gatewayIds.clear();
        this.resetDevices();
        if (this.open?.kind === kind && this.open.index === index) this.open = { kind, index: target };
        else if (this.open?.kind === kind && this.open.index === target) this.open = { kind, index };
        this.commit({ ...this.config, [`${kind}s`]: items });
    }

    private removeItem(kind: Kind, index: number): void {
        const items = this.items(kind).filter((_, i) => i !== index);
        this.gatewayIds.clear();
        this.resetDevices();
        if (this.open?.kind === kind) {
            if (this.open.index === index) this.open = undefined;
            else if (this.open.index > index) this.open = { kind, index: this.open.index - 1 };
        }
        const config: NetworkDevicesCardConfig = { ...this.config, [`${kind}s`]: items };
        // Nothing may stay behind a gateway that is gone.
        const id = kind === "gateway" ? (this.items(kind)[index] as GatewayConfig).id : undefined;
        this.commit(id !== undefined && !items.some((item) => (item as GatewayConfig).id === id) ? dropVia(config, id) : config);
    }

    private addItem(kind: Kind): void {
        const items = [...this.items(kind), kind === "gateway" ? { id: freeId(this.config.gateways ?? [], "gateway") } : {}];
        this.openItem({ kind, index: items.length - 1 });
        this.commit({ ...this.config, [`${kind}s`]: items });
    }

    private valueChanged(event: CustomEvent<{ value: NetworkDevicesCardConfig }>): void {
        // The forms show the defaults. The gateways and groups are edited in their own lists.
        const value = { ...event.detail.value, gateways: this.config.gateways, groups: this.config.groups };
        this.commit(value, typedOnly(tidyTop(value), this.config, ["title"]));
    }

    /** Tidies a configuration and hands it to Home Assistant. */
    private commit(value: NetworkDevicesCardConfig, typed = false): void {
        const config = tidyTop(value);
        // A cleared title is unset, which brings the default back. A space is kept, as it is the way to have none.
        if (config.title == null) delete config.title;
        if (!config.gateways?.length) delete config.gateways;
        if (!config.groups?.length) delete config.groups;
        this.config = config;
        this.typing.changed(typed);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private helper(name: string): string | undefined {
        return helperOf((key) => this.text(key), name, this.text("common.title"));
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static styles = [
        editorListStyle,
        css`
            .move-to {
                flex: 0 1 auto;
                min-width: 0;
                max-width: 40%;
                font: inherit;
                font-size: 13px;
                color: var(--primary-text-color);
                background: var(--card-background-color);
                border: 1px solid var(--divider-color);
                border-radius: 6px;
                padding: 4px 6px;
            }
            .tools {
                display: flex;
                justify-content: flex-end;
            }
            @media (hover: hover) {
                .move-to:hover {
                    border-color: var(--secondary-text-color);
                }
            }
        `,
    ];
}

declare global {
    interface HTMLElementTagNameMap {
        "network-devices-card-editor": NetworkDevicesCardEditor;
    }
}
