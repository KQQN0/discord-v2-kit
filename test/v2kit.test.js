import test from "node:test";
import assert from "node:assert/strict";
import { V2CardBuilder, convertEmbedToV2, ComponentTypeV2, MessageFlagsV2 } from "../src/index.js";

test("V2CardBuilder creates valid Container payload with IsComponentsV2 flag", () => {
  const payload = new V2CardBuilder()
    .setAccentColor("#2B2D31")
    .addHeader("System Status", "All nodes operational")
    .addSeparator()
    .addFields([
      { name: "Latency", value: "14ms" },
      { name: "Uptime", value: "99.98%" }
    ])
    .toMessagePayload({ ephemeral: true });

  assert.equal(payload.flags, MessageFlagsV2.IsComponentsV2 | MessageFlagsV2.Ephemeral);
  assert.equal(payload.components.length, 1);
  assert.equal(payload.components[0].type, ComponentTypeV2.Container);
  assert.equal(payload.components[0].accent_color, 0x2b2d31);
  assert.equal(payload.components[0].components.length, 3);
});

test("convertEmbedToV2 converts legacy embed object cleanly", () => {
  const legacyEmbed = {
    title: "Moderation Log",
    description: "User banned from server.",
    color: 0xff0000,
    thumbnail: { url: "https://example.com/avatar.png" },
    fields: [{ name: "Reason", value: "Exploiting" }],
    footer: { text: "Audit System" }
  };

  const payload = convertEmbedToV2(legacyEmbed);
  const container = payload.components[0];

  assert.equal(payload.flags, MessageFlagsV2.IsComponentsV2);
  assert.equal(container.accent_color, 0xff0000);
  assert.equal(container.components[0].type, ComponentTypeV2.Section);
  assert.equal(container.components[0].accessory.type, ComponentTypeV2.Thumbnail);
});
