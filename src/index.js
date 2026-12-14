export const ComponentTypeV2 = Object.freeze({
  ActionRow: 1,
  Button: 2,
  StringSelect: 3,
  Section: 9,
  TextDisplay: 10,
  Thumbnail: 11,
  MediaGallery: 12,
  File: 13,
  Separator: 14,
  Container: 17
});

export const MessageFlagsV2 = Object.freeze({
  Ephemeral: 64,
  IsComponentsV2: 32768
});

export function resolveAccentColor(color) {
  if (color === undefined || color === null) return undefined;
  if (typeof color === "number") return color;
  if (typeof color === "string") {
    const cleaned = color.replace(/^#/, "");
    const parsed = Number.parseInt(cleaned, 16);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return undefined;
}

export class V2CardBuilder {
  constructor() {
    this._accentColor = undefined;
    this._spoiler = false;
    this._components = [];
  }

  setAccentColor(color) {
    this._accentColor = resolveAccentColor(color);
    return this;
  }

  setSpoiler(spoiler = true) {
    this._spoiler = Boolean(spoiler);
    return this;
  }

  addText(content) {
    if (!content || !String(content).trim()) return this;
    this._components.push({
      type: ComponentTypeV2.TextDisplay,
      content: String(content)
    });
    return this;
  }

  addHeader(title, subtitle = null) {
    const lines = [`### ${title}`];
    if (subtitle) lines.push(subtitle);
    return this.addText(lines.join("\n"));
  }

  addSeparator({ divider = true, spacing = 1 } = {}) {
    this._components.push({
      type: ComponentTypeV2.Separator,
      divider: Boolean(divider),
      spacing: spacing === 2 ? 2 : 1
    });
    return this;
  }

  addSection({ texts = [], thumbnailUrl = null, button = null } = {}) {
    const textComponents = texts
      .filter(Boolean)
      .slice(0, 3)
      .map((t) => ({
        type: ComponentTypeV2.TextDisplay,
        content: String(t)
      }));

    if (textComponents.length === 0) {
      throw new Error("V2 Section requires at least 1 text block.");
    }

    const section = {
      type: ComponentTypeV2.Section,
      components: textComponents
    };

    if (thumbnailUrl) {
      section.accessory = {
        type: ComponentTypeV2.Thumbnail,
        media: { url: String(thumbnailUrl) }
      };
    } else if (button) {
      section.accessory = {
        type: ComponentTypeV2.Button,
        style: button.style ?? 2,
        label: button.label,
        ...(button.customId ? { custom_id: button.customId } : {}),
        ...(button.url ? { url: button.url } : {})
      };
    }

    this._components.push(section);
    return this;
  }

  addFields(fields = [], { inlineSeparator = " · " } = {}) {
    if (!Array.isArray(fields) || fields.length === 0) return this;
    const lines = fields.map((f) => `**${f.name}:** ${f.value}`);
    return this.addText(lines.join("\n"));
  }

  addMediaGallery(urls = []) {
    const items = urls.filter(Boolean).slice(0, 10).map((item) => {
      if (typeof item === "string") {
        return { media: { url: item } };
      }
      return {
        media: { url: item.url },
        ...(item.description ? { description: item.description } : {}),
        ...(item.spoiler ? { spoiler: true } : {})
      };
    });

    if (items.length > 0) {
      this._components.push({
        type: ComponentTypeV2.MediaGallery,
        items
      });
    }
    return this;
  }

  addActionRow(components = []) {
    if (!Array.isArray(components) || components.length === 0) return this;
    this._components.push({
      type: ComponentTypeV2.ActionRow,
      components
    });
    return this;
  }

  toContainerJSON() {
    const container = {
      type: ComponentTypeV2.Container,
      components: this._components
    };
    if (this._accentColor !== undefined) {
      container.accent_color = this._accentColor;
    }
    if (this._spoiler) {
      container.spoiler = true;
    }
    return container;
  }

  toMessagePayload({ ephemeral = false, extraComponents = [] } = {}) {
    const flags = ephemeral
      ? MessageFlagsV2.IsComponentsV2 | MessageFlagsV2.Ephemeral
      : MessageFlagsV2.IsComponentsV2;

    return {
      flags,
      components: [this.toContainerJSON(), ...extraComponents]
    };
  }
}

export function convertEmbedToV2(embedLike, options = {}) {
  const data = typeof embedLike?.toJSON === "function" ? embedLike.toJSON() : (embedLike || {});
  const card = new V2CardBuilder();

  if (data.color !== undefined) {
    card.setAccentColor(data.color);
  }

  const headerLines = [];
  if (data.author?.name) {
    headerLines.push(`-# ${data.author.name}`);
  }
  if (data.title) {
    headerLines.push(data.url ? `### [${data.title}](${data.url})` : `### ${data.title}`);
  }
  if (data.description) {
    headerLines.push(data.description);
  }

  if (headerLines.length > 0) {
    if (data.thumbnail?.url) {
      card.addSection({
        texts: [headerLines.join("\n")],
        thumbnailUrl: data.thumbnail.url
      });
    } else {
      card.addText(headerLines.join("\n"));
    }
  }

  if (Array.isArray(data.fields) && data.fields.length > 0) {
    card.addSeparator({ divider: true, spacing: 1 });
    card.addFields(data.fields);
  }

  if (data.image?.url) {
    card.addMediaGallery([data.image.url]);
  }

  const footerParts = [];
  if (data.footer?.text) footerParts.push(data.footer.text);
  if (data.timestamp) {
    const ts = Math.floor(new Date(data.timestamp).getTime() / 1000);
    if (!Number.isNaN(ts)) footerParts.push(`<t:${ts}:R>`);
  }
  if (footerParts.length > 0) {
    card.addSeparator({ divider: false, spacing: 1 });
    card.addText(`-# ${footerParts.join(" • ")}`);
  }

  return card.toMessagePayload(options);
}
