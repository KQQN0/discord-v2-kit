export interface V2ButtonInput {
  style?: number;
  label: string;
  customId?: string;
  url?: string;
}

export interface V2FieldInput {
  name: string;
  value: string;
  inline?: boolean;
}

export class V2CardBuilder {
  setAccentColor(color: string | number): this;
  setSpoiler(spoiler?: boolean): this;
  addText(content: string): this;
  addHeader(title: string, subtitle?: string | null): this;
  addSeparator(opts?: { divider?: boolean; spacing?: 1 | 2 }): this;
  addSection(opts: { texts: string[]; thumbnailUrl?: string | null; button?: V2ButtonInput | null }): this;
  addFields(fields: V2FieldInput[]): this;
  addMediaGallery(urls: Array<string | { url: string; description?: string; spoiler?: boolean }>): this;
  addActionRow(components: unknown[]): this;
  toContainerJSON(): Record<string, unknown>;
  toMessagePayload(opts?: { ephemeral?: boolean; extraComponents?: unknown[] }): {
    flags: number;
    components: unknown[];
  };
}

export function convertEmbedToV2(
  embedLike: Record<string, any>,
  options?: { ephemeral?: boolean; extraComponents?: unknown[] }
): {
  flags: number;
  components: unknown[];
};
