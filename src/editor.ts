/**
 * The card's visual editor: its title, the gateways and the groups, each opening its own settings under it, how the card
 * rounds its height to the rows of a sections view and how a list that scrolls shows that there is more. Its height mode
 * is set in YAML only.
 */
import { LitElement, css, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { DEFAULT_SCROLL_INDICATOR } from "./const";
import { scrollIndicatorData, scrollIndicatorSchema, tidyScrollIndicator } from "./fade";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { nodesOf } from "./network";
import { rowStepData, rowStepSchema, tidyRowStep } from "./rows";
import type { GatewayConfig, GroupConfig, NetworkDevicesCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

type Kind = "gateway" | "group";

/** How long typing pauses before the change goes to Home Assistant. */
const TYPING_MS = 350;

/** A choice of the gateways a gateway, a group or a device can be behind, leaving out `except`. */
function viaSelector(gateways: GatewayConfig[], except?: string): Record<string, unknown> {
    const ids = gateways.map((gateway) => gateway.id).filter((id) => id && id !== except);
    return { select: { mode: "dropdown", options: [{ value: "", label: "–" }, ...ids.map((id) => ({ value: id, label: id }))] } };
}

function deviceFields(text: (key: string) => string, via?: Record<string, unknown>): Record<string, unknown> {
    return {
        entity: { label: text("editor.entity"), required: true, selector: { entity: {} } },
        icon: { label: text("editor.icon"), selector: { icon: {} } },
        label: { label: text("editor.label"), description: text("editor.label_helper"), selector: { text: {} } },
        name: { label: text("editor.device_name"), description: text("editor.device_name_helper"), selector: { text: {} } },
        ...(via ? { via: { label: text("editor.device_via"), description: text("editor.device_via_helper"), selector: via } } : {}),
    };
}

function gatewaySchema(gateways: GatewayConfig[], index: number, text: (key: string) => string): unknown[] {
    return [
        { name: "id", required: true, selector: { text: {} } },
        { name: "name", selector: { text: {} } },
        { name: "via", selector: viaSelector(gateways, gateways[index]?.id) },
        { name: "entity", selector: { entity: {} } },
        { name: "icon", selector: { icon: {} } },
        { name: "label", selector: { text: {} } },
        { name: "nodes", selector: { object: { multiple: true, label_field: "entity", fields: deviceFields(text) } } },
    ];
}

function groupSchema(gateways: GatewayConfig[], text: (key: string) => string): unknown[] {
    const via = viaSelector(gateways);
    return [
        { name: "group_name", selector: { text: {} } },
        { name: "group_via", selector: via },
        { name: "devices", selector: { object: { multiple: true, label_field: "entity", fields: deviceFields(text, via) } } },
    ];
}

const TOP_SCHEMA = [{ name: "title", selector: { text: {} } }];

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

/**
 * The configuration with every `via` naming a gateway renamed from `from` following it to `to`. Nothing moves while the
 * new id is empty, or while another gateway still has the old one.
 */
export function renameGateway(
    config: NetworkDevicesCardConfig,
    index: number,
    from: string | undefined,
    to: string,
): NetworkDevicesCardConfig {
    const gateways = config.gateways ?? [];
    if (!from || !to || from === to || gateways.some((gateway, i) => i !== index && gateway.id === from)) return config;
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

/** The card's own settings without the defaults the forms fill in, as the configuration keeps them. */
export function tidyTop(value: NetworkDevicesCardConfig): NetworkDevicesCardConfig {
    return tidyScrollIndicator(tidyRowStep({ ...value }), DEFAULT_SCROLL_INDICATOR);
}

/**
 * Whether the only fields that differ between two versions of an object are text fields typed into, so the change can wait
 * for typing to pause. A choice from a list or a picker goes at once.
 */
export function typedOnly(after: object | undefined, before: object | undefined, texts: string[]): boolean {
    const a = (after ?? {}) as Record<string, unknown>;
    const b = (before ?? {}) as Record<string, unknown>;
    const changed = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((key) => JSON.stringify(a[key]) !== JSON.stringify(b[key]));
    return changed.length > 0 && changed.every((key) => texts.includes(key));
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
    /** A typed change waiting to go to Home Assistant, so the card isn't rebuilt on every key. */
    private pending?: number;
    /** Each gateway's last id that wasn't empty, so what is behind it follows it through an id typed over from scratch. */
    private gatewayIds = new Map<number, string>();

    constructor() {
        super();
        // Leaving a text field sends what was typed in it, before a click on the dialog's save button lands. An event sent
        // once the editor has left the page would reach nobody.
        this.addEventListener("focusout", () => {
            if (this.pending !== undefined) this.send();
        });
    }

    public setConfig(config: NetworkDevicesCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        const form = (schema: unknown[]) =>
            html`<ha-form
                .hass=${this.hass}
                .data=${scrollIndicatorData(rowStepData(this.config), DEFAULT_SCROLL_INDICATOR)}
                .schema=${schema}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
        return html`${form(TOP_SCHEMA)} ${this.list("gateway")} ${this.list("group")}
        ${form([...rowStepSchema(this.config, (key) => this.text(key)), ...scrollIndicatorSchema((key) => this.text(key))])}`;
    }

    private items(kind: Kind): (GatewayConfig | GroupConfig)[] {
        return (kind === "gateway" ? this.config.gateways : this.config.groups) ?? [];
    }

    /** The gateways or the groups, each a row that opens its settings under it. */
    private list(kind: Kind): TemplateResult {
        const items = this.items(kind);
        const row = (item: GatewayConfig | GroupConfig, index: number) => {
            const open = this.open?.kind === kind && this.open.index === index;
            const [icon, title, sub] =
                kind === "gateway" ? this.gatewayRow(item as GatewayConfig) : this.groupRow(item as GroupConfig, index);
            return html`<div class="item ${open ? "open" : ""}">
                    <button class="pick" @click=${() => (this.open = open ? undefined : { kind, index })}>
                        <span class="icon"><ha-icon icon=${icon}></ha-icon></span>
                        <span class="text"><b>${title}</b>${sub ? html`<small>${sub}</small>` : nothing}</span>
                        <ha-icon class="chev" icon=${open ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>
                    </button>
                    <button
                        class="act"
                        title=${this.text("editor.move_up")}
                        ?disabled=${index === 0}
                        @click=${() => this.moveItem(kind, index, -1)}
                    >
                        <ha-icon icon="mdi:arrow-up"></ha-icon>
                    </button>
                    <button
                        class="act"
                        title=${this.text("editor.move_down")}
                        ?disabled=${index === items.length - 1}
                        @click=${() => this.moveItem(kind, index, 1)}
                    >
                        <ha-icon icon="mdi:arrow-down"></ha-icon>
                    </button>
                    <button class="act" title=${this.text("editor.remove")} @click=${() => this.removeItem(kind, index)}>
                        <ha-icon icon="mdi:delete-outline"></ha-icon>
                    </button>
                </div>
                ${open ? this.itemForm(kind, index) : nothing}`;
        };
        return html`<div class="items">
            <div class="heading">${this.text(`editor.${kind}s`)}<span>${items.length}</span></div>
            ${items.length ? items.map(row) : html`<div class="none">${this.text(`editor.${kind}s_none`)}</div>`}
            <button class="add" @click=${() => this.addItem(kind)}>
                <ha-icon icon="mdi:plus"></ha-icon>${this.text(`editor.${kind}_add`)}
            </button>
        </div>`;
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
        return [
            "mdi:folder-network-outline",
            group.name || this.text("editor.group_unnamed").replace("{number}", String(index + 1)),
            parts.filter(Boolean).join(" · "),
        ];
    }

    private itemForm(kind: Kind, index: number): TemplateResult {
        const gateways = this.config.gateways ?? [];
        const text = (key: string) => this.text(key);
        // The group's name and via are `group_name` and `group_via` in the form, so their texts differ from a gateway's.
        const data =
            kind === "gateway"
                ? { via: "", ...gateways[index] }
                : (({ name, via, ...rest }: GroupConfig) => ({ group_via: via ?? "", group_name: name, ...rest }))(
                      this.config.groups![index]!,
                  );
        return html`<div class="item-form">
            <ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${kind === "gateway" ? gatewaySchema(gateways, index, text) : groupSchema(gateways, text)}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${(event: CustomEvent<{ value: Record<string, unknown> }>) =>
                    kind === "gateway"
                        ? this.setGateway(index, event.detail.value as unknown as GatewayConfig)
                        : this.setGroup(index, event.detail.value)}
            ></ha-form>
        </div>`;
    }

    /** Writes a gateway's settings. One whose id changes takes everything behind it along, as they name it. */
    private setGateway(index: number, value: GatewayConfig): void {
        const gateways = [...(this.config.gateways ?? [])];
        const before = gateways[index]?.id;
        if (before) this.gatewayIds.set(index, before);
        const after = tidyGateway(value);
        gateways[index] = after;
        this.commit(
            renameGateway({ ...this.config, gateways }, index, this.gatewayIds.get(index), after.id),
            typedOnly(gateways[index], this.config.gateways?.[index], ["id", "name", "label"]),
        );
    }

    private setGroup(index: number, value: Record<string, unknown>): void {
        const { group_name: name, group_via: via, ...rest } = value;
        const groups = [...(this.config.groups ?? [])];
        groups[index] = tidyGroup({ name, via, ...rest } as GroupConfig);
        this.commit({ ...this.config, groups }, typedOnly(groups[index], this.config.groups?.[index], ["name"]));
    }

    private moveItem(kind: Kind, index: number, by: number): void {
        const items = [...this.items(kind)];
        const target = index + by;
        if (target < 0 || target >= items.length) return;
        [items[index], items[target]] = [items[target]!, items[index]!];
        this.gatewayIds.clear();
        if (this.open?.kind === kind && this.open.index === index) this.open = { kind, index: target };
        else if (this.open?.kind === kind && this.open.index === target) this.open = { kind, index };
        this.commit({ ...this.config, [`${kind}s`]: items });
    }

    private removeItem(kind: Kind, index: number): void {
        const items = this.items(kind).filter((_, i) => i !== index);
        this.gatewayIds.clear();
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
        this.open = { kind, index: items.length - 1 };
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
        // An empty title is kept, as it hides the title. Only a title never set is left out.
        if (config.title == null) delete config.title;
        if (!config.gateways?.length) delete config.gateways;
        if (!config.groups?.length) delete config.groups;
        this.config = config;
        // A typed change goes once typing pauses, a click at once, along with anything typed before it.
        window.clearTimeout(this.pending);
        if (typed) this.pending = window.setTimeout(() => this.send(), TYPING_MS);
        else this.send();
    }

    private send(): void {
        window.clearTimeout(this.pending);
        this.pending = undefined;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private helper(name: string): string | undefined {
        const key = `editor.${name}_helper`;
        const helper = translate(this.language(), key);
        return helper === key ? undefined : helper;
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static styles = css`
        .items {
            margin: 16px 0;
        }
        .heading {
            display: flex;
            justify-content: space-between;
            font-weight: 500;
            margin-bottom: 6px;
        }
        .heading span,
        .none {
            color: var(--secondary-text-color);
            font-weight: 400;
        }
        .item {
            display: flex;
            align-items: center;
            border-radius: 8px;
        }
        .item.open {
            background: var(--secondary-background-color);
            border-radius: 8px 8px 0 0;
        }
        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            cursor: pointer;
        }
        button:disabled {
            cursor: default;
            opacity: 0.35;
        }
        .pick {
            flex: 1;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 6px;
            text-align: left;
            border-radius: 8px;
        }
        .item:not(.open) .pick:hover {
            background: var(--secondary-background-color);
        }
        .icon {
            flex: none;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            background: var(--secondary-background-color);
            color: var(--state-icon-color);
            --mdc-icon-size: 18px;
            line-height: 0;
        }
        .text {
            flex: 1;
            min-width: 0;
            display: flex;
            flex-direction: column;
        }
        .text b {
            font-weight: 500;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .text small {
            color: var(--secondary-text-color);
            font-size: 12px;
        }
        .chev,
        .act {
            color: var(--secondary-text-color);
        }
        .act {
            flex: none;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            --mdc-icon-size: 20px;
        }
        .act:not(:disabled):hover {
            background: var(--secondary-background-color);
            color: var(--primary-text-color);
        }
        .item-form {
            background: var(--secondary-background-color);
            border-radius: 0 0 8px 8px;
            padding: 4px 12px 12px;
            margin-bottom: 6px;
        }
        .add {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            margin-top: 8px;
            padding: 6px 12px;
            border-radius: 999px;
            color: var(--primary-color);
            border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
            --mdc-icon-size: 18px;
        }
    `;
}

declare global {
    interface HTMLElementTagNameMap {
        "network-devices-card-editor": NetworkDevicesCardEditor;
    }
}
