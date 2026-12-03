# Network devices card

Home Assistant dashboard card showing which devices of a network answer, in groups, behind gateways and wifi meshes.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/network-devices-card/main/docs/images/overview-light.png#gh-light-mode-only" width="400" alt="A summer cottage's network, a 4G router and a wifi mesh of two access points, three cameras, four sensors and six plugs as green tiles, one heater plug red and named in the box under the header as not answering for 26 minutes">
<img src="https://raw.githubusercontent.com/jesmak/network-devices-card/main/docs/images/overview-dark.png#gh-dark-mode-only" width="400" alt="A summer cottage's network, a 4G router and a wifi mesh of two access points, three cameras, four sensors and six plugs as green tiles, one heater plug red and named in the box under the header as not answering for 26 minutes">
<img src="https://raw.githubusercontent.com/jesmak/network-devices-card/main/docs/images/cut-off-light.png#gh-light-mode-only" width="400" alt="The same network with both access points down, the mesh framed in red, the header saying there is no connection to the cottage wifi and every device behind it grey, its state unknown">
<img src="https://raw.githubusercontent.com/jesmak/network-devices-card/main/docs/images/cut-off-dark.png#gh-dark-mode-only" width="400" alt="The same network with both access points down, the mesh framed in red, the header saying there is no connection to the cottage wifi and every device behind it grey, its state unknown">
</p>

## What is it?

A card for the devices of a network you want to keep an eye on, such as the cameras, sensors and smart plugs of a
summer cottage behind a mobile router, or the access points and servers at home. Each device is a small tile, green
while it answers and red when it doesn't, so the one that dropped off stands out from the twenty that didn't.

Devices sit behind gateways, such as a router, an access point, or a wifi mesh of several access points that is up while any
of them answers. When a gateway stops answering, the devices behind it can't be seen at all, so they turn grey rather
than red, and the header names the gateway that was lost instead of counting twenty alarms. A box under the header
lists the devices that don't answer and for how long.

It isn't tied to one integration. A device is any entity, such as a ping sensor, a device's own connectivity sensor (ESPHome,
Shelly, Zigbee2MQTT), a device tracker or any entity that goes unavailable when its device does.

## Installation

### With the Marketplace

1. Open Settings › Marketplace, choose Add from link and paste `https://github.com/jesmak/network-devices-card`
2. Open Network devices card in the Marketplace and choose Install
3. Refresh your browser

### Manual

1. Take `dist/network-devices-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/network-devices-card.js` and type JavaScript
4. Refresh your browser

## Options

Every option can be set in the card's visual editor, except `height_mode`, `height` and `max_height`, which are set in
YAML. In a sections view the layout tab sets the card's height. They are for where there is no layout tab, such as a
masonry view or a stack.

| Name               | Type   | Description                                                                                                   | Default                              |
| ------------------ | ------ | ------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `title`            | string | The card's title. An empty title leaves only the summary in the header                                        | Network, in the dashboard's language |
| `gateways`         | list   | The gateways, each with the options below, in the order they are shown                                        |                                      |
| `groups`           | list   | The groups of devices, each with the options below, in the order they are shown                               |                                      |
| `row_step`         | string | How the card rounds its height on automatic rows in a sections view, to `full` rows or `half` rows            | `full`                               |
| `scroll_indicator` | string | How a list that scrolls shows there is more, `both` a fading edge and a thin scrollbar, `fade` or `scrollbar` | `both`                               |
| `height_mode`      | string | `auto` fits the content, `fixed` holds the card at `height`, `max` lets it grow up to `max_height`            | `auto`                               |
| `height`           | number | The card's height in pixels with `height_mode: fixed`                                                         |                                      |
| `max_height`       | number | The card's greatest height in pixels with `height_mode: max`                                                  |                                      |

### A gateway's options

A gateway is one device, given as `entity`, or a mesh of several, given as `nodes`. With both, its own `entity` is the
mesh's first node.

| Name     | Type   | Description                                                                                      | Default                                     |
| -------- | ------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| `id`     | string | What the `via` of the gateways, groups and devices behind it names                               | required                                    |
| `name`   | string | The gateway's name in the header when it doesn't answer, and beside a mesh's nodes               | A single device's name, otherwise the `id`  |
| `via`    | string | The `id` of the gateway this one is behind                                                       |                                             |
| `entity` | string | The gateway's device                                                                             |                                             |
| `icon`   | string | Its device's icon                                                                                | The entity's `icon` attribute, or `mdi:lan` |
| `label`  | string | A text beside its device's icon                                                                  |                                             |
| `nodes`  | list   | The devices of a mesh, each with `entity`, `icon`, `label` and `name` as a device in a group has |                                             |

### A group's options

| Name      | Type   | Description                                                                          | Default |
| --------- | ------ | ------------------------------------------------------------------------------------ | ------- |
| `name`    | string | The group's heading. A group without one shows its tiles without a heading           |         |
| `via`     | string | The `id` of the gateway the group's devices are behind, unless a device says another |         |
| `devices` | list   | The group's devices, each with the options below                                     |         |

### A device's options

| Name     | Type   | Description                                                                | Default                                     |
| -------- | ------ | -------------------------------------------------------------------------- | ------------------------------------------- |
| `entity` | string | The entity that tells whether the device answers                           | required                                    |
| `icon`   | string | The tile's icon                                                            | The entity's `icon` attribute, or `mdi:lan` |
| `label`  | string | A text beside the icon, which widens the tile                              |                                             |
| `name`   | string | The device's name in the status box and the tile's tooltip                 | The name of the entity's device             |
| `via`    | string | The `id` of the gateway the device is behind, instead of its group's `via` |                                             |

## What it shows

A device is down when its entity is `unavailable`, when a binary sensor is `off` and when a device tracker is
`not_home`. Any other state counts as answering, so a light that is off still answers. A state Home Assistant doesn't
know yet, `unknown`, is grey.

The gateways come first, on a line of their own, a mesh framed with its name and an arrow where a gateway sits right
behind the one before it. Then each group, under its name, with how many of its devices don't answer. A gateway that
doesn't answer turns everything behind it grey, the gateways behind it included, and the header says it has no
connection. A mesh is down only when none of its nodes answers. While one of them does, the devices behind it are
judged on their own, as the card can't know which node each one uses.

Otherwise the header counts the devices that don't answer, or says that all of them do. The box under it names each device
that doesn't answer and how long it has been gone, and how many devices can't be known. How long comes from when the
entity last changed, which starts over when Home Assistant restarts. Tapping a tile shows that device in the box
instead, with the gateway it is behind, and tapping its name there opens its more-info. Tapping the tile again brings
the list back.

## Sizes

The card fits a section of any width from six columns up. The tiles wrap to as many lines as they need, a mesh with its
nodes too, and an arrow wraps with the gateway it points at. When the title and the summary don't fit side by side, the
summary goes under the title. Long labels and group names are cut short with an ellipsis.

Held to a height, by `height_mode` or by rows in a sections view, the header and the box under it stay in view and the
groups scroll below them. The box then keeps each device to one line, cut short with an ellipsis, with the whole text
as a tooltip. The card never gets lower than the header and a line of tiles, which is three rows in a sections view.

On automatic rows in a sections view the card takes whole rows, so the cards under it stay on the rows, or with
`row_step: half` half rows. The room left over is shared between the lines of tiles. With `max_height`, it grows the
same way up to that height rounded down to its rows.

## Examples

### A summer cottage behind a mobile router

```yaml
type: custom:network-devices-card
title: Summer cottage
gateways:
  - id: router
    entity: binary_sensor.router_ping
    icon: mdi:router-network
    label: 4G router
  - id: wifi
    name: Cottage wifi
    via: router
    nodes:
      - entity: binary_sensor.ap_main_ping
        icon: mdi:access-point
        label: Main
      - entity: binary_sensor.ap_sauna_ping
        icon: mdi:access-point
        label: Sauna
groups:
  - name: Cameras
    via: wifi
    devices:
      - entity: binary_sensor.cam_porch_ping
        icon: mdi:cctv
        label: Porch
      - entity: binary_sensor.cam_shed_ping
        icon: mdi:cctv
        label: Shed
  - name: Plugs
    via: wifi
    devices:
      - entity: binary_sensor.plug_kitchen_status
        icon: mdi:radiator
      - entity: binary_sensor.plug_sauna_status
        icon: mdi:radiator
```

### A device on a cable beside the wifi

A device's own `via` wins over its group's, such as a camera wired to the router while the rest of its group is on the
wifi.

```yaml
groups:
  - name: Cameras
    via: wifi
    devices:
      - entity: binary_sensor.cam_porch_ping
      - entity: binary_sensor.cam_gate_ping
        via: router
```

### Pinging a device that has no sensor of its own

The [Ping](https://www.home-assistant.io/integrations/ping/) integration gives any device with an IP address a
connectivity sensor. Add it in Settings › Devices & services › Add integration › Ping, once for each address.

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code. English
and Finnish are there. To add a language, copy `en.json`, translate its texts and open a pull request. A file may name
a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the language alone (`pt.json`), and
then to English.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/network-devices-card.js`, which
is the file the Marketplace installs and is committed to the repository.

| Path                          | What it contains                                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------- |
| `src/network-devices-card.ts` | The card itself                                                                    |
| `src/editor.ts`               | The visual editor                                                                  |
| `src/network.ts`              | Which devices answer, which gateways cut off what is behind them, the config check |
| `src/glyph.ts`                | Centring an icon by what is drawn in it                                            |
| `src/height.ts`               | The height mode, shared with the author's other cards                              |
| `src/rows.ts`                 | Rounding to the rows of a sections view, shared with the author's other cards      |
| `src/fade.ts`                 | The fading edges of what scrolls, shared with the author's other cards             |
| `src/localize/languages/`     | The card's texts, one JSON file per language                                       |
| `docs/screenshots.json`       | The made-up data the README's screenshots are taken from                           |
| `tests/`                      | Tests, run with vitest                                                             |

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

[![coffee](https://www.buymeacoffee.com/assets/img/custom_images/black_img.png)](https://www.buymeacoffee.com/jesmak)

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/network-devices-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/network-devices-card?style=for-the-badge
[releases]: https://github.com/jesmak/network-devices-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/network-devices-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=network-devices-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/network-devices-card.svg?style=for-the-badge
