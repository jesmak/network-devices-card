/**
 * A dashboard card showing at a glance whether the devices of a network answer: a tile per device in groups, the gateways
 * and meshes they sit behind, and which devices are cut off rather than down.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import { CARD_VERSION } from "./const";
import "./editor";
import { ScrollFade, fadeStyles } from "./fade";
import { centreIcon } from "./glyph";
import type { HomeAssistant } from "./hass";
import { cardSize, gridRows, heightStyle, removedOptions, rowsHeight, validHeight, validRows, wholeRows } from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import { idsInfo, lineRest, lookHeader, lookLine, lookMessage, lookScroll, markBar, measureLine, problem } from "./look";
import type { LineFit, LinePart } from "./look";
import { faultOf, networkOf, watchedOf } from "./network";
import type { DeviceView, GatewayView, GroupView, Network } from "./network";
import { levelOf, shortName, summaryOf } from "./summary";
import type { Level, Summary } from "./summary";
import { ICON_MODES, LAYOUTS, iconModeOf } from "./types";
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

/** The icon of the network's state, and the one while the card has a problem to tell instead. */
const STATE_ICONS: Record<Level, string> = {
    up: "mdi:check-network-outline",
    down: "mdi:lan-disconnect",
    unknown: "mdi:help-network-outline",
};
const STATELESS_ICON = "mdi:lan";

/** The icon of entities that aren't there, as the shared problems have it. */
const MISSING_ICON = "mdi:help-circle-outline";

/** The least rows the card can be held to: the header, the line under it and a panel of one line of tiles. */
const MIN_ROWS = 3;

/** Under this width of card its padding is 12 px rather than 16, as on every card. */
const NARROW_PX = 400;

/** A held card spreads less than a row of room over its lines of tiles, and leaves more under them. */
const ROW_WITH_GAP_PX = 64;

/** Room for a measure read in fractions of a pixel, smaller than the 1/64 px a browser lays out in. */
const SLACK_PX = 0.01;

/** The most a line of tiles is drawn off the height it is counted as, on a page zoomed out as far as it goes. */
const DRAWN_PX = 1 / 8;

/** The most a line of tiles gives up above and below it, which leaves half of the gap between two lines. */
const SQUEEZE_PX = 1.5;

const px = (value: string) => parseFloat(value) || 0;

/** Whether the browser has the Popover API, which a tile's popup needs. */
function hasPopovers(): boolean {
    return "showPopover" in HTMLElement.prototype;
}

/**
 * What each line of tiles grows by to fill the room to spare. When the room is a few pixels short, what each gives up, as a
 * negative number, or 0 when the lines can't give enough. It is in steps whose half the browser can lay out, so that at full
 * size what is drawn is what is counted. On a zoomed page it isn't, which `steadyHeight()` is for.
 */
export function lineShare(spare: number, lines: number): number {
    if (!lines || Math.abs(spare) <= SLACK_PX) return 0;
    if (spare > 0) return Math.floor((spare / lines) * 32) / 32;
    const share = Math.ceil((-spare / lines) * 32) / 32;
    return share <= 2 * SQUEEZE_PX ? -share : 0;
}

/**
 * The content's height to fill the rows by, from the one just measured and the last one used. A zoomed page draws each line
 * a hair off its counted height, and another hair off after its share has changed, so a card that followed every measure
 * would correct itself forever. A content lower than the last by no more than those hairs is taken as unchanged.
 */
export function steadyHeight(content: number, last: number, lines: number): number {
    return content < last && last - content <= lines * DRAWN_PX ? last : content;
}

/**
 * How much smaller an element is drawn than laid out, as in a dialog's opening scale. 1 when it isn't drawn. Its computed
 * width is its border box's, as it is `box-sizing: border-box`, and exact, where `offsetWidth` is rounded: a width of part
 * pixels would pass for a scale, and a mesh's frame come out a hair too narrow for its tiles.
 */
export function drawnScale(element: HTMLElement): number {
    const layout = parseFloat(getComputedStyle(element).width) || element.offsetWidth;
    return layout ? element.getBoundingClientRect().width / layout || 1 : 1;
}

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
        text(config.icon) &&
        (config.icon_color == null || typeof config.icon_color === "boolean") &&
        (config.hide_scrollbar == null || typeof config.hide_scrollbar === "boolean") &&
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
    /** The device whose popup is open, by its key. */
    @state() private open?: string;
    @state() private narrow = false;
    /** The whole rows the card fills on a sections view's automatic rows, in pixels, or 0. */
    @state() private filled = 0;
    /** The pixels each line of tiles grows by to fill the card's rows. */
    @state() private share = 0;
    /** The lines of tiles the share was given to, as the last render drew them. */
    @state() private lines = 0;
    /** How the line fits its width, as `measureLine()` measured it. */
    @state() private lineFit: LineFit = { rest: "words", label: true };
    /** The device whose popup the click under way has just closed, so the same click doesn't open it again. */
    private dismissed?: string;
    private tileLines = 0;
    /** The content's height the rows were last filled by. */
    private content = 0;
    private network: Network = { gateways: [], groups: [], devices: [], cutOff: [], missing: [] };
    private watched: string[] = [];
    private timer?: number;
    private frame?: number;
    private iconTimer?: number;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());

    constructor() {
        super();
        new ScrollFade(
            this,
            () => (this.held() ? this.renderRoot.querySelectorAll<HTMLElement>(".list") : []),
            () => this.config?.hide_scrollbar === true,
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
        const language = browserLanguage();
        if (!wellFormed(config)) throw new Error(translate(language, "common.invalid_configuration"));
        const removed = removedOptions(config);
        if (removed.length) throw new Error(this.format(translate(language, "common.removed_options"), { options: removed.join(", ") }));
        if (config.layout != null && !LAYOUTS.includes(config.layout)) throw new Error(translate(language, "common.invalid_layout"));
        if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) {
            throw new Error(translate(language, "common.invalid_icon_mode"));
        }
        if (!validRows(config, MIN_ROWS)) throw new Error(this.format(translate(language, "common.invalid_rows"), { min: MIN_ROWS }));
        if (!validHeight(config, MIN_ROWS)) {
            throw new Error(this.format(translate(language, "common.invalid_height"), { min: rowsHeight(MIN_ROWS) }));
        }
        const fault = faultOf(config);
        if (fault) throw new Error(this.format(translate(language, fault.key), fault.values ?? {}));
        this.config = { ...config };
        this.watched = watchedOf(this.config);
    }

    public getCardSize(): number {
        return this.isLine() ? 2 : cardSize(this.config ?? {});
    }

    /** With no rows or height of its own the card follows its content, which the layout tab calls automatic. */
    public getGridOptions(): Record<string, unknown> {
        if (this.isLine()) return { columns: 12, min_columns: 6, rows: 1, min_rows: 1, max_rows: 1 };
        const rows = gridRows(this.config ?? {});
        return { columns: 12, min_columns: 6, min_rows: MIN_ROWS, ...(rows === undefined ? {} : { rows }) };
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
        window.removeEventListener("scroll", this.hidePopup, true);
        // Taken off the page, a showing popup is hidden without a toggle event, so back on it the first tap would only close
        // what is already closed.
        this.open = undefined;
        this.dismissed = undefined;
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
        // An update already queued still runs after the card has left the page, and must not start watching again.
        if (!this.isConnected) return;
        const card = this.renderRoot.querySelector("ha-card");
        if (card) this.resizes?.observe(card);
        this.measureSoon();
    }

    private isLine(): boolean {
        return this.config?.layout === "line";
    }

    private held(): boolean {
        return !this.isLine() && heightStyle(this.config ?? {}, this.layout) !== "";
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => {
            const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
            const width = card?.offsetWidth ?? 0;
            if (width > 0 && width < NARROW_PX !== this.narrow) {
                this.narrow = !this.narrow;
                return;
            }
            this.centreIcons();
            if (this.isLine()) {
                this.fitLine();
                return;
            }
            markBar(this, this.renderRoot.querySelector<HTMLElement>(".look-scroll"));
            this.fitMeshes();
            this.countLines();
            this.fillRows();
        });
    }

    /** Measures the line, as `measureLine()` says. */
    private fitLine(): void {
        const fit = measureLine(this.renderRoot, this.lineFit);
        if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) this.lineFit = fit;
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
            if (!mesh.offsetWidth) return 0;
            const scale = drawnScale(mesh);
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
     * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows. Held
     * to rows or a height, it is that tall and its groups scroll. Either way the room left over, less than a row, is shared
     * between the lines of tiles, so it never gathers into one gap. A held card with a row or more to spare leaves it under
     * its groups. One a few pixels short takes them from the lines, and scrolls only when they can't give enough.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const list = card?.querySelector<HTMLElement>(":scope > .list");
        if (!card || !card.offsetWidth) return;
        const held = this.held();
        if (!held && this.layout !== "grid") {
            if (this.filled) this.filled = 0;
            if (this.share) this.share = 0;
            return;
        }
        const scale = drawnScale(card);
        const style = getComputedStyle(card);
        const top = card.getBoundingClientRect().top;
        const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
        // The list grows to whatever height a held card gives it, so its content is what counts, less what the last render
        // gave the lines.
        const bottom = (list?.firstElementChild ?? card).getBoundingClientRect().bottom;
        const measured = list ? (bottom - top) / scale + foot - this.share * this.lines : this.bareHeight(card) / scale;
        const lines = this.tileLines;
        const content = steadyHeight(measured, this.content, lines);
        this.content = content;
        // A problem's few words would otherwise take two rows or three by the card's width.
        let filled = held ? 0 : Math.max(wholeRows(content - SLACK_PX), list ? 0 : rowsHeight(MIN_ROWS));
        // A few pixels over a whole row, the lines give them up rather than the card takes a row more.
        const fewer = filled - ROW_WITH_GAP_PX;
        if (fewer >= MIN_ROWS * ROW_WITH_GAP_PX - 8 && lineShare(fewer - content, lines) < 0) filled = fewer;
        let spare = held ? card.offsetHeight - content : filled - content;
        if (held && spare >= ROW_WITH_GAP_PX) spare = 0;
        if (filled !== this.filled) this.filled = filled;
        const share = lineShare(spare, lines);
        if (Math.abs(share - this.share) > SLACK_PX) this.share = share;
        if (lines !== this.lines) this.lines = lines;
    }

    /** The card's height without the rows it fills, as a problem's text takes all of those. */
    private bareHeight(card: HTMLElement): number {
        const filled = card.style.minHeight;
        card.style.minHeight = "";
        const height = card.getBoundingClientRect().height;
        card.style.minHeight = filled;
        return height;
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.config || !this.hass) return nothing;
        const trouble = this.wholeTrouble();
        if (trouble && this.isLine()) return html`<ha-card class="look-line">${trouble}</ha-card>`;
        const summary = summaryOf(this.network);
        if (this.isLine()) return this.renderLine(summary);
        const { gateways, groups } = this.network;
        const classes = [this.held() ? "held" : "follows", this.narrow ? "narrow" : ""].filter(Boolean).join(" ");
        const share = this.share ? `--ndc-line-share: ${this.share}px` : "";
        const filled = this.filled && !this.held() ? `min-height: ${this.filled}px` : "";
        const style = [heightStyle(this.config, this.layout), filled, share].filter(Boolean).join("; ");
        return html`<ha-card class=${classes} style=${style}>
            ${
                trouble
                    ? html`${this.troubleHeader()} ${trouble}`
                    : html`${this.header(summary)} ${this.missingLine()}
                          <div class="list look-scroll">
                              <div class="groups">
                                  ${this.gatewayPanel(gateways.filter((gateway) => gateway.nodes.length))}
                                  ${groups.map((group, index) => this.groupPanel(group, index))}
                              </div>
                          </div>`
            }
            ${this.popup()}
        </ha-card>`;
    }

    /** Why the card has nothing at all to show, or nothing when at least one of its devices is there. */
    private wholeTrouble(): TemplateResult | undefined {
        const { devices, missing } = this.network;
        if (devices.length) return undefined;
        const beside = this.isLine();
        return missing.length
            ? problem("missing", this.count("common.missing", missing.length), { ids: missing, beside })
            : problem("setup", this.text("common.no_devices"), { beside });
    }

    /** The entities that aren't there, on a line over the devices that are. */
    private missingLine(): TemplateResult | typeof nothing {
        const { missing } = this.network;
        if (!missing.length) return nothing;
        return html`<div class="look-message">
            <ha-icon icon=${MISSING_ICON}></ha-icon>
            <div class="look-message-text">
                <span class="look-message-words">${this.count("common.missing", missing.length)}</span> ${idsInfo(missing)}
            </div>
        </div>`;
    }

    /** With a problem the header is the icon and the title alone, or left out when the card has neither. */
    private troubleHeader(): TemplateResult | typeof nothing {
        const title = this.cardTitle();
        const disc = this.disc();
        if (!title && disc === nothing) return nothing;
        return html`<div class="look-header">
            ${disc}
            <div class="look-title" title=${title || nothing}>${title}</div>
        </div>`;
    }

    /** The title or none, a space being none in the editor. */
    private cardTitle(): string {
        const title = this.config!.title ?? this.text("common.title");
        return title.trim();
    }

    /** The header row, with the state's disc, the title and the pill, and under it the line that says it in words. */
    private header(summary: Summary): TemplateResult {
        const level = levelOf(summary);
        const title = this.cardTitle();
        const words = this.words(summary);
        const plain = this.wordsText(summary);
        return html`<div class="look-header">
                ${this.disc(level)}
                ${
                    title
                        ? html`<div class="look-title" title=${title}>${title}</div>`
                        : html`<div class="look-title untitled" title=${plain}>${words}</div>`
                }
                ${this.pill(summary)}
            </div>
            ${title ? html`<div class="look-sub" title=${plain}>${words}</div>` : nothing}`;
    }

    /** The icon of the network's state, or the user's own, in the state's colour unless the user has turned it off. */
    private disc(level?: Level): TemplateResult | typeof nothing {
        const { icon, icon_color: color } = this.config!;
        const custom = iconModeOf(this.config!) === "custom";
        if (custom && !icon) return nothing;
        const picture = custom ? icon! : level ? STATE_ICONS[level] : STATELESS_ICON;
        return html`<span class="look-disc ${color === false ? "" : (level ?? "")}">${this.icon(picture)}</span>`;
    }

    /** The count at the header's right: all of them, the ones that don't answer, or the gateway cut off. */
    private pill(summary: Summary): TemplateResult {
        const [text, tone] =
            summary.kind === "cut"
                ? [this.format(this.text("card.cut_off"), { names: summary.gateways.map((gateway) => gateway.name).join(", ") }), "down"]
                : summary.kind === "down"
                  ? [this.count("card.group_down", summary.devices.length), "down"]
                  : summary.kind === "unknown"
                    ? [this.format(this.text("card.summary_unknown"), { unknown: summary.unknown, count: summary.count }), ""]
                    : [`${summary.count}/${summary.count}`, ""];
        return html`<span class="pill ${tone}" title=${text}>${text}</span>`;
    }

    /** What the header says in words, the names of what doesn't answer in the error colour. */
    private words(summary: Summary): TemplateResult {
        switch (summary.kind) {
            case "cut": {
                const gateway = summary.gateways.map((item) => item.name).join(", ");
                return html`<span class="down">${gateway}</span> ${this.downFor(summary.since)}${this.unknownAfter(summary.unknown)}`;
            }
            case "down":
                if (summary.devices.length === 1) {
                    const device = summary.devices[0]!;
                    return html`<span class="down">${device.name}</span> ${this.downFor(device.since)}`;
                }
                return html`${summary.devices.map(
                    (device, index) =>
                        html`${index ? ", " : ""}<span class="down">${shortName(device)}</span>${this.since(device.since, " ")}`,
                )}`;
            case "unknown":
                return html`${this.count("card.unknown", summary.unknown)}`;
            default:
                return html`${this.count("card.all_answer", summary.count)}`;
        }
    }

    /** The same words as plain text, for the tooltip. */
    private wordsText(summary: Summary): string {
        switch (summary.kind) {
            case "cut":
                return `${summary.gateways.map((item) => item.name).join(", ")} ${this.downFor(summary.since)}${this.unknownAfter(summary.unknown)}`;
            case "down":
                return summary.devices.length === 1
                    ? `${summary.devices[0]!.name} ${this.downFor(summary.devices[0]!.since)}`
                    : summary.devices.map((device) => `${shortName(device)}${this.since(device.since, " ")}`).join(", ");
            case "unknown":
                return this.count("card.unknown", summary.unknown);
            default:
                return this.count("card.all_answer", summary.count);
        }
    }

    /** How many devices can't be known, after the gateway cut off, or nothing when nothing is behind it. */
    private unknownAfter(unknown: number): string {
        return unknown ? ` · ${this.count("card.unknown", unknown)}` : "";
    }

    /** "not answering for 26 min", or without a time "not answering". */
    private downFor(since: number | undefined): string {
        return since === undefined
            ? this.text("card.down")
            : this.format(this.text("card.down_for"), { time: this.duration(Date.now() - since) });
    }

    /** How long since, after `before`, or nothing without a time. */
    private since(since: number | undefined, before = ""): string {
        return since === undefined ? "" : `${before}${this.duration(Date.now() - since)}`;
    }

    /** The line layout: the state's disc, the most pressing thing in words, and the rest after it. */
    private renderLine(summary: Summary): TemplateResult {
        const level = levelOf(summary);
        let main: string;
        let parts: LinePart[] = [];
        switch (summary.kind) {
            case "cut": {
                main = this.format(this.text("card.cut_off"), { names: summary.gateways.map((gateway) => gateway.name).join(", ") });
                parts = [
                    ...(summary.unknown
                        ? [{ long: this.count("card.unknown", summary.unknown), short: summary.unknown, icon: "mdi:help-network-outline" }]
                        : []),
                    ...(summary.since === undefined
                        ? []
                        : [{ long: this.since(summary.since), short: this.since(summary.since), icon: "mdi:clock-outline", minor: true }]),
                ];
                break;
            }
            case "down":
                if (summary.devices.length === 1) {
                    const device = summary.devices[0]!;
                    // The label, as a full name would leave the line no room for how long.
                    main = this.format(this.text("card.line_down_device"), { name: shortName(device) });
                    if (device.since !== undefined) {
                        parts = [{ long: this.since(device.since), short: this.since(device.since), icon: "mdi:clock-outline" }];
                    }
                } else {
                    main = this.count("card.line_down", summary.devices.length);
                    parts = [{ long: summary.devices.map(shortName).join(", ") }];
                }
                break;
            case "unknown":
                main = this.format(this.text("card.summary_unknown"), { unknown: summary.unknown, count: summary.count });
                break;
            default:
                main = this.count("card.summary_up", summary.count);
        }
        const { missing } = this.network;
        if (missing.length) {
            parts.push({ icon: MISSING_ICON, title: `${this.count("common.missing", missing.length)}\n${missing.join(", ")}` });
        }
        const classes = ["look-line", `look-fit-${this.lineFit.rest}`];
        return html`<ha-card class=${classes.join(" ")}>
            ${this.disc(level)}
            <span class="look-line-main ${level}" title=${main}>${main}</span>
            ${lineRest(parts, this.lineFit)}
        </ha-card>`;
    }

    /** The gateways in their order, a mesh framed with its name, and an arrow where one sits behind the one before it. */
    private gatewayPanel(gateways: GatewayView[]): TemplateResult | typeof nothing {
        if (!gateways.length) return nothing;
        const cutOff = new Set(this.network.cutOff);
        return html`<section class="panel">
            <div class="panel-head"><span class="panel-name">${this.text("card.connections")}</span></div>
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
        </section>`;
    }

    /** A named group is a panel with its name and how many of its devices don't answer. One without a name is its tiles. */
    private groupPanel(group: GroupView, index: number): TemplateResult | typeof nothing {
        if (!group.devices.length) return nothing;
        const tiles = html`<div class="tiles">${group.devices.map((device) => this.tile(device))}</div>`;
        if (!group.name) return html`<div class="bare" data-group=${index}>${tiles}</div>`;
        const down = group.devices.filter((device) => device.status === "down").length;
        return html`<section class="panel" data-group=${index}>
            <div class="panel-head">
                <span class="panel-name" title=${group.name}>${group.name}</span>
                ${down ? html`<span class="pill down">${this.count("card.group_down", down)}</span>` : nothing}
            </div>
            ${tiles}
        </section>`;
    }

    private tile(device: DeviceView): TemplateResult {
        const open = device.key === this.open;
        return html`<button
            class="tile ${device.status} ${device.label ? "" : "bare-icon"}"
            title=${device.name}
            aria-label=${`${device.name}, ${this.statusText(device)}`}
            aria-haspopup=${hasPopovers() ? "dialog" : nothing}
            aria-expanded=${hasPopovers() ? (open ? "true" : "false") : nothing}
            @click=${(event: Event) => this.tapped(device, event.currentTarget as HTMLElement)}
        >
            ${this.icon(device.icon)}${device.label ? html`<span class="label">${device.label}</span>` : nothing}
        </button>`;
    }

    /** A tile opens its device's popup, or without the Popover API its more-info. */
    private tapped(device: DeviceView, tile: HTMLElement): void {
        if (!hasPopovers()) {
            this.moreInfo(device.entity);
            return;
        }
        void this.showPopup(device.key, tile);
    }

    private statusText(device: DeviceView): string {
        if (device.status === "up") return this.text("card.up");
        if (device.status === "unknown") return this.text("card.state_unknown");
        return this.downFor(device.since);
    }

    /** The open device's popup: its name, its status and for how long, its gateway, and a button to its more-info. */
    private popup(): TemplateResult | typeof nothing {
        if (!hasPopovers()) return nothing;
        const device = this.open ? this.network.devices.find((item) => item.key === this.open) : undefined;
        const close = this.text("card.close");
        const status = device
            ? device.status === "up"
                ? this.text("card.popup_up")
                : device.status === "unknown"
                  ? this.text("card.popup_unknown")
                  : device.since === undefined
                    ? this.text("card.popup_down")
                    : this.format(this.text("card.popup_down_for"), { time: this.duration(Date.now() - device.since) })
            : "";
        return html`<div
            class="popup"
            popover="auto"
            role="dialog"
            aria-label=${device?.name ?? nothing}
            @beforetoggle=${this.popupToggled}
        >
            ${
                device
                    ? html`<div class="popup-title">
                              <span class="look-disc ${device.status}">${this.icon(device.icon)}</span>
                              <span class="popup-name">${device.name}</span>
                              <button class="close" title=${close} aria-label=${close} @click=${this.hidePopup}>
                                  <ha-icon icon="mdi:close"></ha-icon>
                              </button>
                          </div>
                          <div class="popup-status ${device.status}">${status}</div>
                          ${
                              device.behind
                                  ? html`<div class="popup-gateway">
                                        ${this.format(this.text("card.gateway"), { name: device.behind })}
                                    </div>`
                                  : nothing
                          }
                          <button class="more" @click=${() => this.moreInfoFromPopup(device.entity)}>
                              ${this.text("card.show_details")}
                          </button>`
                    : nothing
            }
        </div>`;
    }

    /**
     * Opens a device's popup under its tile, or over it when there is no room under, centred on the tile and kept on the
     * card. It is in the top layer, so a held card doesn't clip it and nothing in the card moves.
     */
    private async showPopup(key: string, tile: HTMLElement): Promise<void> {
        if (this.dismissed === key) return;
        // From the keyboard nothing has closed the popup before the click, as a pointer does.
        if (this.open === key) {
            this.hidePopup();
            return;
        }
        const showing = this.open !== undefined;
        this.open = key;
        await this.updateComplete;
        const popup = this.renderRoot.querySelector<HTMLElement>(".popup");
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!popup || !card) return;
        if (!showing) popup.showPopover();
        const margin = 8;
        const at = tile.getBoundingClientRect();
        const box = card.getBoundingClientRect();
        const width = Math.min(box.width - 24, 300);
        popup.style.width = `${width}px`;
        const centred = at.left + at.width / 2 - width / 2;
        const left = Math.max(box.left + 12, Math.min(centred, box.right - 12 - width));
        popup.style.left = `${Math.max(margin, Math.min(left, window.innerWidth - width - margin))}px`;
        const height = popup.offsetHeight;
        const under = at.bottom + 6;
        popup.style.top = `${under + height > window.innerHeight - margin ? Math.max(margin, at.top - height - 6) : under}px`;
        // It stays where it was opened, so it closes when anything scrolls from under it.
        window.addEventListener("scroll", this.hidePopup, { capture: true, passive: true });
    }

    private readonly hidePopup = (): void => this.renderRoot.querySelector<HTMLElement>(".popup")?.hidePopover();

    /**
     * A click outside closes the popup before the click itself arrives. One on the popup's own tile would open it again,
     * so that tile is remembered until the click is over.
     */
    private readonly popupToggled = (event: Event): void => {
        if ((event as ToggleEvent).newState !== "closed") return;
        window.removeEventListener("scroll", this.hidePopup, true);
        this.dismissed = this.open;
        this.open = undefined;
        setTimeout(() => (this.dismissed = undefined));
    };

    private moreInfoFromPopup(entityId: string): void {
        this.hidePopup();
        this.moreInfo(entityId);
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
            lookHeader,
            lookScroll,
            lookLine,
            lookMessage,
            fadeStyles,
            css`
                :host {
                    --ndc-up: var(--success-color, #43a047);
                    --ndc-down: var(--error-color, #db4437);
                    --ndc-unknown: var(--secondary-text-color);
                    /* What each line of tiles grows or shrinks by to fill the card's rows, above and below it. */
                    --ndc-line-share: 0px;
                }

                ha-card {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    padding: 16px;
                    box-sizing: border-box;
                    transition: none;
                }

                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                }

                /* The header row and the line under it are one part, so the line sits 2 px under the title. */
                .look-header + .look-sub {
                    margin-top: -14px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                ha-card.held .list {
                    flex: 1 1 0;
                    min-height: 0;
                }

                ha-card.follows .list {
                    overflow: visible;
                }

                .groups {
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

                .look-disc.up {
                    --look-state: var(--ndc-up);
                }

                .look-disc.down {
                    --look-state: var(--ndc-down);
                }

                .look-disc.unknown {
                    --look-state: var(--ndc-unknown);
                }

                .look-title.untitled {
                    font-size: 16px;
                }

                .down {
                    color: var(--ndc-down);
                }

                .pill {
                    flex: none;
                    max-width: 60%;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-size: 12px;
                    line-height: 18px;
                    padding: 0 8px;
                    border-radius: 999px;
                    color: var(--secondary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .pill.down {
                    color: var(--ndc-down);
                    background: color-mix(in srgb, var(--ndc-down) 15%, transparent);
                }

                /* The card's own gap is over it, also after a header without a line under it. */
                .look-header + .look-message:not(.look-middle) {
                    margin-top: 0;
                }

                .panel {
                    padding: 8px 10px 10px;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                .panel-head {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                    margin-bottom: 8px;
                }

                .panel-name {
                    flex: 1 1 auto;
                    min-width: 0;
                    font-size: 14px;
                    line-height: 20px;
                    font-weight: 600;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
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

                /* An area that takes a click gets a 12 % tint more behind it. */
                @media (hover: hover) {
                    .tile:hover {
                        background: color-mix(in srgb, var(--ndc-up) 24%, transparent);
                    }

                    .tile.down:hover {
                        background: color-mix(in srgb, var(--ndc-down) 30%, transparent);
                    }

                    .tile.unknown:hover {
                        background: color-mix(in srgb, var(--ndc-unknown) 24%, transparent);
                    }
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
                    outline-offset: 1px;
                }

                /* The line layout. */
                .look-line-main.down {
                    color: var(--ndc-down);
                }

                .look-line .look-disc {
                    flex: none;
                }

                /* The popup, in the top layer. */
                .popup {
                    box-sizing: border-box;
                    inset: auto;
                    margin: 0;
                    padding: 12px 14px 14px;
                    border: 1px solid var(--divider-color);
                    border-radius: 12px;
                    /* The card's colour over the page's, as a theme's card may be see-through and the popup lies over tiles. */
                    background:
                        linear-gradient(var(--ha-card-background, var(--card-background-color, #fff)) 0 0),
                        var(--primary-background-color, #fff);
                    color: var(--primary-text-color);
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
                    font-size: 13px;
                    line-height: 20px;
                }

                .popup-title {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 8px;
                }

                .popup-name {
                    flex: 1 1 auto;
                    min-width: 0;
                    font-size: 14px;
                    font-weight: var(--ha-font-weight-medium, 500);
                    overflow-wrap: break-word;
                }

                .popup-status.up {
                    color: var(--ndc-up);
                }

                .popup-status.down {
                    color: var(--ndc-down);
                }

                .popup-status.unknown,
                .popup-gateway {
                    color: var(--secondary-text-color);
                }

                /* A round icon button, standing out of the popup's padding by as much as its disc is larger than its icon. */
                .close {
                    --mdc-icon-size: 20px;
                    flex: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 32px;
                    height: 32px;
                    margin: -6px -6px -6px 0;
                    border-radius: 50%;
                    color: var(--secondary-text-color);
                }

                .close ha-icon {
                    display: flex;
                }

                /* The popup's one call to action, a filled pill in the primary colour. */
                .more {
                    margin-top: 12px;
                    padding: 6px 14px;
                    border-radius: 999px;
                    font-weight: var(--ha-font-weight-medium, 500);
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                }

                @media (hover: hover) {
                    .close:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                        color: var(--primary-text-color);
                    }

                    .more:hover {
                        filter: brightness(1.1);
                    }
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
