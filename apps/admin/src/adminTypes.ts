export interface AdminAgeTier {
  id: string;
  label: string;
  rangeLabel: string;
  description: string;
  color: string;
  icon?: string;
  parentMode: boolean;
  minAgeMonths?: number;
  maxAgeMonths?: number;
}

export interface AdminActivity {
  id: string;
  title: string;
  description: string;
  type: string;
  color: string;
  order: number;
  contentJson: string;
}

export interface AdminModule {
  id: string;
  title: string;
  description: string;
  color: string;
  order: number;
  ageTierIdsJson: string | null;
  activities: AdminActivity[];
}

export interface AdminCategory {
  id: string;
  courseId: string;
  title: string;
  description: string;
  color: string;
  order: number;
  modules: AdminModule[];
}

export interface AdminCourse {
  id: string;
  title: string;
  description: string;
  status: string;
  version: number;
  categories: AdminCategory[];
}

export interface AdminAsset {
  id: string;
  kind: string;
  label: string;
  localPath: string;
  remoteUrl?: string;
  checksum?: string;
  version: number;
  emojiFallback?: string;
}

export interface CatalogSnapshot {
  id: string;
  version: number;
  publishedAt: string;
  createdAt: string;
}

export interface DashboardStats {
  courses: number;
  categories: number;
  modules: number;
  activities: number;
  assets: number;
  ageTiers: number;
}
