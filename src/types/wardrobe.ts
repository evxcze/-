export type ScreenId =
  | 'onboarding'
  | 'home'
  | 'wardrobe'
  | 'add-item'
  | 'styling'
  | 'mypage';

export type BottomTabId = 'home' | 'wardrobe' | 'styling' | 'calendar' | 'mypage';

export type CategoryType =
  | '상의'
  | '하의'
  | '아우터'
  | '원피스'
  | '신발'
  | '가방'
  | '액세서리';

export type WearStatus = '착용 가능' | '세탁 중' | '보관 중';

export interface WardrobeItem {
  id: string;
  name: string;
  shortName?: string;
  category: CategoryType;
  color: string;
  colorHex: string;
  seasons: string[];
  styleTags: string[];
  material: string;
  image: string;
  lastWornLabel: string;
  daysSinceWorn: number;
  status: WearStatus;
  liked?: boolean;
  wearCount: number;
  brand?: string;
  price?: string;
  purchaseDate?: string;
  createdAt: number;
}

export interface OutfitLook {
  id: string;
  code: 'A' | 'B' | 'C' | 'CUSTOM';
  title: string;
  tabLabel: string;
  occasion: string;
  mood: string;
  tempBadge: string;
  description: string;
  itemIds: string[];
  saved: boolean;
}

export interface CalendarLog {
  day: number; // 1..31 in Dec 2026
  type: 'worn' | 'planned';
  outfitId: string;
  outfitTitle: string;
  previewImage: string;
}

export interface UserPreferences {
  name: string;
  styles: string[];
  colors: string[];
  categories: string[];
  occasions: string[];
  location: string;
}
