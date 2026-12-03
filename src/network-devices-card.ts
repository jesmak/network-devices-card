/**
 * A dashboard card showing at a glance whether the devices of a network answer: a tile per device in groups, the gateways
 * and meshes they sit behind, and which devices are cut off rather than down.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import { CARD_VERSION, DEFAULT_SCROLL_INDICATOR } from "./const";
import "./editor";
import { ScrollFade, fadeStyles, scrollIndicator, validScrollIndicator } from "./fade";
import type { HomeAssistant } from "./hass";
import { centreIcon } from "./glyph";
import { gridMinRows, heightCardSize, heightStyle, validHeight } from "./height";
import { browserLanguage, translate } from "./localize/localize";
import { faultOf, networkOf, watchedOf } from "./network";
import type { DeviceView, GatewayView, GroupView, Network } from "./network";
import { drawnScale, fillLimit, filledHeight, filledStyle, spareRoom, validRowStep } from "./rows";
import type { NetworkDevicesCardConfig } from "./types";

console.info(
    `%c  NETWORK-DEVICES-CARD \n%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "network-devices-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/network-devices-card",
    preview: true,
});

/**
 * A held card's padding and border, its header with the summary wrapped under the title as on a narrow card, the gap under
 * it, a line's heading and the gap under it, and a line holding a mesh. Measured live.
 */
const MINIMUM_PX = 26 + 46 + 10 + 21 + 4 + 38;

const px = (value: string) => parseFloat(value) || 0;

/**
 * The lines a wrapping row of tiles takes. Tiles of one line are centred on it, so a mesh, taller than a tile, starts
 * higher than the tile beside it: a new line starts only below the bottom of the one before.
 */
export function wrappedLines(boxes: { top: number; height: number }[]): number {
    let lines = 0;
    let bottom = -Infinity;
    for (const { top, height } of boxes) {
        if (top >= bottom) lines++;
        bottom = top >= bottom ? top + height : Math.max(bottom, top + height);
    }
    return lines;
}

/** The parts the card itself puts in its ha-card, one after another. */
const CARD_PARTS = [".hd", ".box", ".list", ".empty"].map((part) => `:scope > ${part}`).join(", ");

/** Is the configuration's shape something the card can draw? What it points at is checked by `faultOf`. */
function wellFormed(config: NetworkDevicesCardConfig): boolean {
    const text = (value: unknown) => value === undefined || typeof value === "string";
    const device = (value: unknown, via: boolean) => {
        const entry = value as Record<string, unknown> | null;
        return (
            Boolean(entry) &&
            typeof entry === "object" &&
            typeof entry!.entity === "string" &&
            text(entry!.icon) &&
            text(entry!.label) &&
            text(entry!.name) &&
            (via ? text(entry!.via) : entry!.via === undefined)
        );
    };
    const list = (value: unknown, each: (item: unknown) => boolean) => value === undefined || (Array.isArray(value) && value.every(each));
    return (
        Boolean(config) &&
        text(config.title) &&
        list(
            config.gateways,
            (gateway) =>
                Boolean(gateway) &&
                typeof gateway === "object" &&
                typeof (gateway as { id?: unknown }).id === "string" &&
                (["name", "entity", "icon", "label", "via"] as const).every((key) => text((gateway as Record<string, unknown>)[key])) &&
                list((gateway as { nodes?: unknown }).nodes, (node) => device(node, false)),
        ) &&
        list(
            config.groups,
            (group) =>
                Boolean(group) &&
                typeof group === "object" &&
                text((group as { name?: unknown }).name) &&
                text((group as { via?: unknown }).via) &&
                list((group as { devices?: unknown }).devices, (entry) => device(entry, true)),
        )
    );
}

@customElement("network-devices-card")
export class NetworkDevicesCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: NetworkDevicesCardConfig;
    /** The device shown in the status box in place of the ones that don't answer. */
    @state() private selected?: string;
    @state() private filled = 0;
    /** The pixels each line of tiles grows by to fill the card's rows. */
    @state() private share = 0;
    /** The lines of tiles the share was given to, as the last render drew them. */
    @state() private lines = 0;
    private tileLines = 0;
    private network: Network = { gateways: [], groups: [], devices: [], cutOff: [] };
    private watched: string[] = [];
    private timer?: number;
    private frame?: number;
    private iconTimer?: number;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());

    constructor() {
        super();
        new ScrollFade(
            this,
            () => (this.heightStyle() ? this.renderRoot.querySelectorAll<HTMLElement>(".list") : []),
            () => scrollIndicator(this.config ?? {}, DEFAULT_SCROLL_INDICATOR),
        );
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("network-devices-card-editor");
    }

    /** A group of the first few connectivity sensors, so the card shows something from the card picker. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        const entities = Object.values(hass?.states ?? {})
            .filter((state) => state?.entity_id.startsWith("binary_sensor.") && state.attributes.device_class === "connectivity")
            .slice(0, 6)
            .map((state) => ({ entity: state!.entity_id }));
        return entities.length ? { groups: [{ devices: entities }] } : {};
    }

    public setConfig(config: NetworkDevicesCardConfig): void {
        if (!wellFormed(config)) throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
        const fault = faultOf(config);
        if (fault) throw new Error(this.format(translate(browserLanguage(), fault.key), fault.values ?? {}));
        if (!validHeight(config)) throw new Error(translate(browserLanguage(), "common.invalid_height"));
        if (!validRowStep(config)) throw new Error(translate(browserLanguage(), "common.invalid_row_step"));
        if (!validScrollIndicator(config)) throw new Error(translate(browserLanguage(), "common.invalid_scroll_indicator"));
        this.config = { ...config };
        this.watched = watchedOf(this.config);
    }

    public getCardSize(): number {
        const lines = (this.config?.gateways?.length ? 1 : 0) + (this.config?.groups ?? []).length;
        return heightCardSize(this.config ?? {}, 1 + lines, MINIMUM_PX);
    }

    public getGridOptions(): Record<string, unknown> {
        return { columns: 12, min_columns: 6, rows: "auto", min_rows: gridMinRows(MINIMUM_PX) };
    }

    public connectedCallback(): void {
        super.connectedCallback();
        // How long a device has been gone moves on with the clock, not only with the states.
        this.timer = window.setInterval(() => this.requestUpdate(), 60_000);
        this.requestUpdate();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        window.clearInterval(this.timer);
        window.clearTimeout(this.iconTimer);
        this.resizes?.disconnect();
        cancelAnimationFrame(this.frame ?? 0);
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        if (changed.size > 1 || !changed.has("hass")) return true;
        const old = changed.get("hass") as HomeAssistant | undefined;
        if (!old || !this.hass || old.locale !== this.hass.locale) return true;
        return this.watched.some((entity) => old.states[entity] !== this.hass!.states[entity]);
    }

    protected willUpdate(): void {
        if (this.hass && this.config) this.network = networkOf(this.hass, this.config);
    }

    protected updated(): void {
        const card = this.renderRoot.querySelector("ha-card");
        if (card) this.resizes?.observe(card);
        this.measureSoon();
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => {
            this.fitMeshes();
            this.countLines();
            this.fillRows();
            this.centreIcons();
        });
    }

    /** Home Assistant loads icons on its own time, so those not there yet are tried again for a few seconds. */
    private centreIcons(tries = 25): void {
        window.clearTimeout(this.iconTimer);
        let missing = false;
        for (const icon of this.renderRoot.querySelectorAll<HTMLElement>("ha-icon.centred")) {
            if (!icon.style.translate && !centreIcon(icon)) missing = true;
        }
        if (missing && tries) this.iconTimer = window.setTimeout(() => this.centreIcons(tries - 1), 200);
    }

    /** Ends a mesh's frame at its widest line of tiles, as a box whose content wraps otherwise takes all the width it could. */
    private fitMeshes(): void {
        const meshes = [...this.renderRoot.querySelectorAll<HTMLElement>(".mesh")];
        for (const mesh of meshes) mesh.style.maxWidth = "";
        const widths = meshes.map((mesh) => {
            const scale = mesh.offsetWidth ? drawnScale(mesh) : 0;
            if (!scale) return 0;
            const style = getComputedStyle(mesh);
            const parts = [...mesh.querySelectorAll(".mesh-name, .tile")].map((part) => part.getBoundingClientRect().right);
            const content = (Math.max(...parts) - mesh.getBoundingClientRect().left) / scale;
            // Rounded up, so a fraction of a pixel doesn't wrap a tile that fitted.
            return Math.ceil(content + px(style.paddingRight) + px(style.borderRightWidth));
        });
        meshes.forEach((mesh, index) => {
            if (widths[index]) mesh.style.maxWidth = `${widths[index]}px`;
        });
    }

    /** The lines the tiles wrap to, every group's together. */
    private countLines(): void {
        this.tileLines = [...this.renderRoot.querySelectorAll<HTMLElement>(".tiles")].reduce(
            (sum, tiles) =>
                sum +
                wrappedLines(
                    [...tiles.children].map((tile) => ({
                        top: (tile as HTMLElement).offsetTop,
                        height: (tile as HTMLElement).offsetHeight,
                    })),
                ),
            0,
        );
    }

    /**
     * In a sections view whose rows are left automatic, the card takes the whole rows its content needs, or the half rows
     * with `row_step: half`, up to the limit of a card that grows up to one. Then every line of tiles grows by the same
     * amount to fill them, so the room left over never gathers into one gap. A card held to a height grows its lines the
     * same way to fill it, and scrolls when its tiles need more.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card || !card.clientWidth) return;
        const scale = drawnScale(card);
        const limit = fillLimit(this.config ?? {}, this.layout, MINIMUM_PX);
        const held = !limit && Boolean(this.heightStyle());
        if (!limit && !held) {
            if (this.filled) this.filled = 0;
            if (this.share) this.share = 0;
            return;
        }
        const style = getComputedStyle(card);
        let content = px(style.borderTopWidth) + px(style.borderBottomWidth) + px(style.paddingTop) + px(style.paddingBottom);
        const parts = [...card.querySelectorAll<HTMLElement>(CARD_PARTS)];
        for (const part of parts) {
            const partStyle = getComputedStyle(part);
            // The list grows to whatever height the card is given, so its content is what counts.
            const inner = part.classList.contains("list") ? (part.firstElementChild as HTMLElement | null) : part;
            content += px(partStyle.marginTop) + (inner?.getBoundingClientRect().height ?? 0) / scale + px(partStyle.marginBottom);
        }
        content += Math.max(0, parts.length - 1) * px(style.rowGap);
        // What the last render gave the lines is not content.
        content -= this.share * this.lines;
        const lines = this.tileLines;
        const filled = held ? 0 : filledHeight(content, this.config ?? {}, limit);
        const spare = spareRoom(held ? card.getBoundingClientRect().height / scale : filled, content);
        const share = lines ? spare / lines : 0;
        if (filled !== this.filled) this.filled = filled;
        if (share !== this.share) this.share = share;
        if (lines !== this.lines) this.lines = lines;
    }

    private heightStyle(): string {
        return heightStyle(this.config ?? {}, this.layout, MINIMUM_PX);
    }

    private cardStyle(): string {
        const style = filledStyle(this.config ?? {}, this.layout, MINIMUM_PX, this.filled);
        return [style, this.share ? `--ndc-line-share: ${this.share}px` : ""].filter(Boolean).join("; ");
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.config || !this.hass) return nothing;
        const { gateways, groups, devices } = this.network;
        const held = Boolean(this.heightStyle());
        return html`<ha-card class=${held ? "held" : ""} style=${this.cardStyle()}>
            ${this.header()} ${this.box()}
            ${
                devices.length
                    ? html`<div class="list">
                          <div class="list-body">
                              ${this.gatewayLine(gateways.filter((gateway) => gateway.nodes.length))}
                              ${groups.map((group) => this.groupLine(group))}
                          </div>
                      </div>`
                    : html`<div class="empty">${this.text("common.no_devices")}</div>`
            }
        </ha-card>`;
    }

    /** The title, and in a few words whether everything answers. */
    private header(): TemplateResult {
        const { devices, cutOff } = this.network;
        const down = devices.filter((device) => device.status === "down").length;
        const unknown = devices.filter((device) => device.status === "unknown").length;
        const values = { count: devices.length, down, unknown };
        const [summary, level] = cutOff.length
            ? [this.format(this.text("card.cut_off"), { names: cutOff.map((gateway) => gateway.name).join(", ") }), "down"]
            : down
              ? [this.format(this.text("card.summary_down"), values), "down"]
              : unknown
                ? [this.format(this.text("card.summary_unknown"), values), "unknown"]
                : [this.count("card.summary_up", devices.length), "up"];
        const title = this.config!.title ?? this.text("common.title");
        return html`<div class="hd">
            ${this.icon(level === "down" ? "mdi:lan-disconnect" : "mdi:check-network-outline", `hd-icon ${level}`)}
            ${title ? html`<div class="hd-title" title=${title}>${title}</div>` : nothing}
            ${devices.length ? html`<div class="hd-summary ${level}" title=${summary}>${summary}</div>` : nothing}
        </div>`;
    }

    /** The device tapped, or else the devices that don't answer and for how long, and how many can't be known. */
    private box(): TemplateResult | typeof nothing {
        const { devices } = this.network;
        const chosen = devices.find((device) => device.key === this.selected);
        if (chosen) {
            return html`<div class="box">
                <div class="box-line">
                    <button class="box-name" @click=${() => this.moreInfo(chosen.entity)}>${chosen.name}</button> ·
                    <span class=${chosen.status}>${this.statusText(chosen)}</span>
                </div>
                ${chosen.behind ? html`<div class="box-sub">${this.format(this.text("card.behind"), { name: chosen.behind })}</div>` : nothing}
            </div>`;
        }
        const down = devices.filter((device) => device.status === "down");
        const unknown = devices.filter((device) => device.status === "unknown").length;
        if (!down.length && !unknown) return nothing;
        return html`<div class="box">
            ${down.map(
                (device) =>
                    html`<div class="box-line" title=${`${device.name} · ${this.statusText(device)}`}>
                        <button class="box-name down" @click=${() => this.moreInfo(device.entity)}>${device.name}</button>
                        ${this.statusText(device)}
                    </div>`,
            )}
            ${unknown ? html`<div class="box-sub">${this.count("card.unknown", unknown)}</div>` : nothing}
        </div>`;
    }

    private statusText(device: DeviceView): string {
        if (device.status === "up") return this.text("card.up");
        if (device.status === "unknown") return this.text("card.state_unknown");
        return device.since === undefined
            ? this.text("card.down")
            : this.format(this.text("card.down_for"), { time: this.duration(Date.now() - device.since) });
    }

    /** The gateways in their order, a mesh framed with its name, and an arrow where one sits behind the one before it. */
    private gatewayLine(gateways: GatewayView[]): TemplateResult | typeof nothing {
        if (!gateways.length) return nothing;
        const cutOff = new Set(this.network.cutOff);
        return html`<div class="line">
            <div class="line-head"><span>${this.text("card.connections")}</span></div>
            <div class="tiles">
                ${gateways.map((gateway) => {
                    const own = gateway.mesh
                        ? html`<span class="mesh ${cutOff.has(gateway) ? "down" : ""}">
                              <span class="mesh-name">${gateway.name}</span>
                              <span class="mesh-nodes">${gateway.nodes.map((node) => this.tile(node))}</span>
                          </span>`
                        : gateway.nodes.map((node) => this.tile(node));
                    // The arrow wraps to a new line with the gateway it points at, never apart from it.
                    return gateway.chained
                        ? html`<span class="hop"><ha-icon class="arrow" icon="mdi:chevron-right"></ha-icon>${own}</span>`
                        : own;
                })}
            </div>
        </div>`;
    }

    private groupLine(group: GroupView): TemplateResult | typeof nothing {
        if (!group.devices.length) return nothing;
        const down = group.devices.filter((device) => device.status === "down").length;
        return html`<div class="line">
            ${
                group.name
                    ? html`<div class="line-head">
                          <span class="line-name" title=${group.name}>${group.name}</span>
                          ${down ? html`<span class="down">${this.count("card.group_down", down)}</span>` : nothing}
                      </div>`
                    : nothing
            }
            <div class="tiles">${group.devices.map((device) => this.tile(device))}</div>
        </div>`;
    }

    private tile(device: DeviceView): TemplateResult {
        const chosen = device.key === this.selected;
        return html`<button
            class="tile ${device.status} ${chosen ? "chosen" : ""}"
            title=${device.name}
            aria-label=${`${device.name}, ${this.statusText(device)}`}
            aria-pressed=${chosen ? "true" : "false"}
            @click=${() => (this.selected = chosen ? undefined : device.key)}
        >
            ${this.icon(device.icon)}${device.label ? html`<span class="label">${device.label}</span>` : nothing}
        </button>`;
    }

    /** An icon centred by its glyph. A changed icon is a new element, so a glyph is never measured from the icon before it. */
    private icon(icon: string, classes = ""): unknown {
        return keyed(icon, html`<ha-icon class="centred ${classes}" icon=${icon}></ha-icon>`);
    }

    private duration(ms: number): string {
        const minutes = Math.max(0, Math.floor(ms / 60_000));
        if (minutes < 60) return this.format(this.text("card.minutes"), { minutes });
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return this.format(this.text("card.hours"), { hours, minutes: minutes % 60 });
        return this.format(this.text("card.days"), { days: Math.floor(hours / 24), hours: hours % 24 });
    }

    private moreInfo(entityId: string): void {
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    /** A text with a count, from its `_one` form for one and its `_other` form for any other number. */
    private count(key: string, count: number): string {
        return this.format(this.text(`${key}_${count === 1 ? "one" : "other"}`), { count });
    }

    private format(text: string, values: Record<string, string | number>): string {
        return Object.entries(values).reduce((result, [name, value]) => result.replaceAll(`{${name}}`, String(value)), text);
    }

    static get styles(): CSSResultGroup {
        return [
            fadeStyles,
            css`
                :host {
                    --ndc-up: var(--success-color, #43a047);
                    --ndc-down: var(--error-color, #db4437);
                    --ndc-unknown: var(--secondary-text-color);
                    /* What each line of tiles grows by to fill the card's rows, above and below it. */
                    --ndc-line-share: 0px;
                }
                ha-card {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    padding: 12px;
                    box-sizing: border-box;
                    transition: none;
                    container-type: inline-size;
                    justify-content: space-between;
                }
                ha-card.held .list {
                    flex: 1 1 0;
                    min-height: 0;
                    overflow-y: auto;
                    scrollbar-width: thin;
                    scrollbar-gutter: stable;
                }
                ha-card.held .list-body {
                    padding-right: 6px;
                }
                .list-body {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    padding: 0;
                    cursor: pointer;
                    text-align: inherit;
                }
                /* The summary goes under the title when the two don't fit side by side. */
                .hd {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 2px 8px;
                    min-width: 0;
                }
                .hd-icon {
                    flex: none;
                    --mdc-icon-size: 20px;
                    line-height: 0;
                }
                .hd-title {
                    flex: 0 1 auto;
                    min-width: 0;
                    max-width: calc(100% - 28px);
                    font-size: 16px;
                    font-weight: 500;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .hd-summary {
                    flex: 0 1 auto;
                    min-width: 0;
                    max-width: 100%;
                    margin-left: auto;
                    font-size: 13px;
                    color: var(--secondary-text-color);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .up {
                    color: var(--ndc-up);
                }
                .down {
                    color: var(--ndc-down);
                }
                .unknown {
                    color: var(--ndc-unknown);
                }
                .hd-summary.up {
                    color: var(--secondary-text-color);
                }
                .empty {
                    color: var(--secondary-text-color);
                    text-align: center;
                }
                .box {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    padding: 8px 10px;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--secondary-text-color) 8%, transparent);
                    font-size: 13px;
                }
                .box-name {
                    font-weight: 500;
                }
                .box-name:hover {
                    text-decoration: underline;
                }
                .box-sub {
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }
                /* Held, the card keeps its texts to one line, so its height depends on its width alone. */
                ha-card.held .box-line,
                ha-card.held .box-sub {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .line {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }
                .line-head {
                    display: flex;
                    gap: 8px;
                    font-size: 13px;
                    color: var(--secondary-text-color);
                    min-width: 0;
                }
                .line-name {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .line-head .down {
                    flex: none;
                }
                .tiles {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 6px;
                }
                .tiles > * {
                    margin-block: calc(var(--ndc-line-share) / 2);
                }
                .tile {
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    box-sizing: border-box;
                    height: 30px;
                    min-width: 30px;
                    max-width: 100%;
                    padding: 0 6px;
                    border-radius: 9px;
                    font-size: 13px;
                    color: var(--ndc-up);
                    background: color-mix(in srgb, var(--ndc-up) 12%, transparent);
                    --mdc-icon-size: 17px;
                }
                .tile ha-icon {
                    flex: none;
                    line-height: 0;
                }
                /* An icon's glyph leaves 2 of its 24 units empty at its edge, so the text's side gets as much more to look even. */
                .tile:has(.label) {
                    padding-right: calc(6px + var(--mdc-icon-size) / 12);
                }
                .tile .label {
                    color: var(--primary-text-color);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .tile.down {
                    color: var(--ndc-down);
                    background: color-mix(in srgb, var(--ndc-down) 18%, transparent);
                }
                .tile.down .label {
                    color: var(--ndc-down);
                }
                .tile.unknown {
                    color: var(--ndc-unknown);
                    background: color-mix(in srgb, var(--ndc-unknown) 12%, transparent);
                }
                .tile.unknown .label {
                    color: var(--ndc-unknown);
                }
                .tile.chosen {
                    outline: 2px solid var(--primary-color);
                    outline-offset: -2px;
                }
                .mesh {
                    display: inline-flex;
                    flex-wrap: wrap;
                    align-items: flex-start;
                    gap: 0 6px;
                    max-width: 100%;
                    box-sizing: border-box;
                    padding: 3px;
                    border-radius: 12px;
                    border: 1px dashed color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
                }
                .hop > .mesh {
                    flex: 0 1 auto;
                    min-width: 0;
                }
                /* Beside the name while its widest tile fits there, otherwise under it. */
                .mesh-nodes {
                    flex: 1 1 min-content;
                    min-width: 0;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 6px;
                }
                /* As tall as a tile, so it is level with the first line of them. */
                .mesh-name {
                    padding-left: 6px;
                    font-size: 11px;
                    line-height: 30px;
                    color: var(--secondary-text-color);
                }
                .mesh.down {
                    border-color: var(--ndc-down);
                }
                .mesh.down .mesh-name {
                    color: var(--ndc-down);
                }
                .hop {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                    max-width: 100%;
                }
                /* A mesh wraps its nodes in the room beside the gateway before it, and goes under it only when its widest tile doesn't fit. */
                .tiles > .hop,
                .tiles > .mesh {
                    flex: 1 1 min-content;
                    max-width: max-content;
                    min-width: 0;
                }
                .arrow {
                    flex: none;
                    color: var(--secondary-text-color);
                    --mdc-icon-size: 16px;
                    line-height: 0;
                }
                button:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 2px;
                }
            `,
        ];
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "network-devices-card": NetworkDevicesCard;
    }
}
