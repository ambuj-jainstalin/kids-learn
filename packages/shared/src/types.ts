export type PublishStatus = "draft" | "published" | "archived";

export type ActivityType =
  | "see-hear-sequence"
  | "count-see-hear"       // show N objects + the number + auto-speak
  | "tap-play-number"
  | "find-number"
  | "match-quantity"
  | "order-number"
  | "missing-number"
  | "song-loop"
  | "object-identify"
  | "color-match"
  | "shape-hunt"
  | "phonics-sound-match"
  | "counting"
  | "number-pick"
  | "letter-sound"
  | "letter-object"
  | "shape-tap"
  | "shape-match"
  | "color-tap"
  | "color-pick"
  | "object-tap"
  | "object-pick"
  | "song-player";

export type AssetKind = "image" | "audio";

export interface AssetRef {
  id: string;
  kind: AssetKind;
  label: string;
  localPath: string;
  remoteUrl?: string;
  checksum?: string;
  version: number;
  emojiFallback?: string;
}

export interface AgeTier {
  id: string;
  label: string;
  rangeLabel: string;
  description: string;
  color: string;
  icon?: string;
  imageAssetId?: string;
  parentMode?: boolean;
  minAgeMonths?: number;
  maxAgeMonths?: number;
}

export interface ActivityChoice {
  id: string;
  label: string;
  imageAssetId?: string;
  emojiFallback?: string;
  color?: string;
  isCorrect?: boolean;
}

export interface ActivityContent {
  prompt: string;
  instruction?: string;
  choices?: ActivityChoice[];
  answer?: string;
  targetCount?: number;
  items?: ActivityChoice[];
  sequenceItems?: ActivityChoice[];
  sequenceLabel?: string;
  repeatCount?: number;
}

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  color: string;
  imageAssetId?: string;
  emojiFallback?: string;
  order: number;
  content: ActivityContent;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  ageTierIds?: string[];
  color: string;
  imageAssetId?: string;
  emojiFallback?: string;
  order: number;
  activities: Activity[];
}

export interface Category {
  id: string;
  title: string;
  description: string;
  color: string;
  imageAssetId?: string;
  emojiFallback?: string;
  order: number;
  modules: Module[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  status: PublishStatus;
  version: number;
  categories: Category[];
}

export interface CatalogSnapshot {
  id: string;
  version: number;
  publishedAt: string;
  courses: Course[];
  ageTiers: AgeTier[];
  assets: AssetRef[];
}

export interface ChildProfile {
  id: string;
  name: string;
  ageTierId: string;
  color: string;
  updatedAt: string;
}
