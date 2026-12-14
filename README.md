# discord-v2-kit

[![CI](https://github.com/KQQN0/discord-v2-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/KQQN0/discord-v2-kit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)

A lightweight, zero-dependency layout builder and **legacy Embed-to-V2 converter** for **Discord Components V2** (`ContainerBuilder`, `SectionBuilder`, `TextDisplayBuilder`, `SeparatorBuilder`, `MediaGalleryBuilder`).

Works directly with `discord.js` v14.18+ (`interaction.reply(payload)` / `channel.send(payload)`).

---

## Installation

```bash
npm install discord-v2-kit
```

---

## Usage

### 1. Build a Components V2 Card
```js
import { V2CardBuilder } from "discord-v2-kit";

const payload = new V2CardBuilder()
  .setAccentColor("#2B2D31")
  .addSection({
    texts: ["### Deployment Report", "Production cluster synced successfully."],
    thumbnailUrl: "https://example.com/icon.png"
  })
  .addSeparator()
  .addFields([
    { name: "Region", value: "eu-central-1" },
    { name: "Active Workers", value: "12" }
  ])
  .toMessagePayload({ ephemeral: true });

await interaction.reply(payload);
```

### 2. Migrate Legacy `EmbedBuilder` to Components V2
```js
import { EmbedBuilder } from "discord.js";
import { convertEmbedToV2 } from "discord-v2-kit";

const legacyEmbed = new EmbedBuilder()
  .setTitle("Rank Updated")
  .setDescription("Promoted to Officer.")
  .setColor(0x00f0ff)
  .addFields({ name: "Moderator", value: "@KQQN" });

const v2Payload = convertEmbedToV2(legacyEmbed, { ephemeral: true });
await interaction.reply(v2Payload);
```

---

## License
MIT © [Kaan Yılmaz (KQQN0)](https://github.com/KQQN0)
