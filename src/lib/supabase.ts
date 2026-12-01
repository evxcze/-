import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ADD_ITEM_COLORS, COLOR_OPTIONS } from '../data/mockWardrobe';
import type {
  CalendarLog,
  CategoryType,
  UserPreferences,
  WardrobeItem,
  WearStatus,
} from '../types/wardrobe';

const SUPABASE_URL = 'https://lwxdmptsnhuvobltukgj.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'sb_publishable_5ltw2fifepqDE7e_yzicoQ_UW02GjKd';

const isConfigured =
  String(SUPABASE_URL) !== 'YOUR_SUPABASE_URL' &&
  String(SUPABASE_ANON_KEY) !== 'YOUR_SUPABASE_ANON_KEY' &&
  String(SUPABASE_URL).startsWith('http');

// createClient expects the base project URL (without /rest/v1/)
const BASE_SUPABASE_URL = isConfigured
  ? String(SUPABASE_URL).replace(/\/rest\/v1\/?$/, '')
  : '';

export const isMockMode = !isConfigured;

export const supabase: SupabaseClient | null = isConfigured
  ? createClient(BASE_SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export interface WardrobeItemRow {
  id: string | number;
  name: string;
  category: string | null;
  color: string | null;
  season: string | string[] | null;
  style_tag: string | string[] | null;
  material_thickness: string | null;
  status: string | null;
  is_favorite: boolean | null;
  last_worn_date: string | null;
  image_url: string | null;
  created_at: string | null;
}

const VALID_CATEGORIES: CategoryType[] = [
  '상의',
  '하의',
  '아우터',
  '원피스',
  '신발',
  '가방',
  '액세서리',
];

const VALID_STATUSES: WearStatus[] = ['착용 가능', '세탁 중', '보관 중'];

function parseTagList(value: string | string[] | null | undefined, fallback: string[]): string[] {
  if (Array.isArray(value)) {
    const cleaned = value.map((v) => String(v).trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : fallback;
  }
  if (typeof value === 'string' && value.trim()) {
    const cleaned = value
      .split(/[,·/]/)
      .map((v) => v.trim())
      .filter(Boolean);
    return cleaned.length > 0 ? cleaned : fallback;
  }
  return fallback;
}

function resolveColorHex(colorName: string): string {
  const found =
    ADD_ITEM_COLORS.find((c) => c.label === colorName) ??
    COLOR_OPTIONS.find((c) => c.label === colorName);
  return found?.hex ?? '#9B8AB8';
}

function parseLastWorn(lastWornDate: string | null | undefined): {
  label: string;
  daysSinceWorn: number;
} {
  if (!lastWornDate) {
    return { label: '오늘 등록됨', daysSinceWorn: 0 };
  }
  const trimmed = lastWornDate.trim();
  const parsedTime = Date.parse(trimmed);
  if (!Number.isNaN(parsedTime) && /^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    const now = new Date('2026-12-02T12:00:00Z').getTime();
    const diffDays = Math.max(0, Math.floor((now - parsedTime) / (1000 * 60 * 60 * 24)));
    if (diffDays === 0) return { label: '오늘 착용', daysSinceWorn: 0 };
    if (diffDays === 1) return { label: '어제 착용', daysSinceWorn: 1 };
    if (diffDays >= 30) return { label: `${diffDays}일 미착용`, daysSinceWorn: diffDays };
    return { label: `${diffDays}일 전 착용`, daysSinceWorn: diffDays };
  }
  const dayMatch = trimmed.match(/(\d+)\s*일/);
  const days = dayMatch ? Number(dayMatch[1]) : trimmed.includes('어제') ? 1 : 0;
  return { label: trimmed, daysSinceWorn: days };
}

export function mapRowToWardrobeItem(row: WardrobeItemRow): WardrobeItem {
  const category = VALID_CATEGORIES.includes(row.category as CategoryType)
    ? (row.category as CategoryType)
    : '상의';
  const color = row.color?.trim() || '아이보리';
  const status = VALID_STATUSES.includes(row.status as WearStatus)
    ? (row.status as WearStatus)
    : '착용 가능';
  const { label, daysSinceWorn } = parseLastWorn(row.last_worn_date);
  const createdTs = row.created_at ? Date.parse(row.created_at) : Date.now();

  return {
    id: String(row.id),
    name: row.name || '이름 없는 의류',
    shortName: row.name || '의류',
    category,
    color,
    colorHex: resolveColorHex(color),
    seasons: parseTagList(row.season, ['가을', '겨울']),
    styleTags: parseTagList(row.style_tag, ['클래식']),
    material: row.material_thickness?.trim() || '보통',
    image: row.image_url?.trim() || '/assets/garments/navy_wool_coat.png',
    lastWornLabel: label,
    daysSinceWorn,
    status,
    liked: Boolean(row.is_favorite),
    wearCount: daysSinceWorn >= 30 ? 1 : 5,
    createdAt: Number.isNaN(createdTs) ? Date.now() : createdTs,
  };
}

export interface FetchWardrobeResult {
  items: WardrobeItem[] | null;
  fromDb: boolean;
  errorMessage?: string;
}

export async function fetchWardrobeItems(): Promise<FetchWardrobeResult> {
  if (!supabase) {
    return { items: null, fromDb: false };
  }
  try {
    const { data, error } = await supabase
      .from('wardrobe_items')
      .select(
        'id, name, category, color, season, style_tag, material_thickness, status, is_favorite, last_worn_date, image_url, created_at'
      )
      .order('created_at', { ascending: false });

    if (error) {
      return { items: null, fromDb: false, errorMessage: error.message };
    }

    const mapped = (data as WardrobeItemRow[]).map(mapRowToWardrobeItem);
    return { items: mapped, fromDb: true };
  } catch (err) {
    return {
      items: null,
      fromDb: false,
      errorMessage: err instanceof Error ? err.message : 'Supabase 조회 실패',
    };
  }
}

export interface InsertWardrobeResult {
  item: WardrobeItem | null;
  synced: boolean;
  errorMessage?: string;
}

export async function insertWardrobeItem(item: WardrobeItem): Promise<InsertWardrobeResult> {
  if (!supabase) {
    return { item, synced: false };
  }
  try {
    const payload = {
      name: item.name,
      category: item.category,
      color: item.color,
      season: item.seasons.join(', '),
      style_tag: item.styleTags.join(', '),
      material_thickness: item.material,
      status: item.status,
      is_favorite: Boolean(item.liked),
      last_worn_date: null as string | null,
      image_url: item.image,
    };

    let { data, error } = await supabase
      .from('wardrobe_items')
      .insert(payload)
      .select(
        'id, name, category, color, season, style_tag, material_thickness, status, is_favorite, last_worn_date, image_url, created_at'
      )
      .single();

    // Retry with array syntax if Supabase schema defines season / style_tag as text[]
    if (error && error.code === '22P02') {
      const arrayRetry = await supabase
        .from('wardrobe_items')
        .insert({
          ...payload,
          season: item.seasons,
          style_tag: item.styleTags,
        })
        .select(
          'id, name, category, color, season, style_tag, material_thickness, status, is_favorite, last_worn_date, image_url, created_at'
        )
        .single();
      data = arrayRetry.data;
      error = arrayRetry.error;
    }

    if (error || !data) {
      return { item: null, synced: false, errorMessage: error?.message || '저장 실패' };
    }

    return {
      item: mapRowToWardrobeItem(data as WardrobeItemRow),
      synced: true,
    };
  } catch (err) {
    return {
      item: null,
      synced: false,
      errorMessage: err instanceof Error ? err.message : 'Supabase 저장 오류',
    };
  }
}

export async function updateWardrobeFavorite(
  itemId: string,
  isFavorite: boolean
): Promise<{ synced: boolean; errorMessage?: string }> {
  if (!supabase) return { synced: false };
  try {
    const { error } = await supabase
      .from('wardrobe_items')
      .update({ is_favorite: isFavorite })
      .eq('id', itemId);

    if (error) {
      return { synced: false, errorMessage: error.message };
    }
    return { synced: true };
  } catch (err) {
    return {
      synced: false,
      errorMessage: err instanceof Error ? err.message : '즐겨찾기 업데이트 실패',
    };
  }
}

export async function updateWardrobeItemFields(
  itemId: string,
  fields: Partial<Pick<WardrobeItemRow, 'name' | 'status' | 'last_worn_date'>>
): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('wardrobe_items').update(fields).eq('id', itemId);
  } catch {
    // Graceful fallback
  }
}

export async function deleteWardrobeItemFromDb(itemId: string): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('wardrobe_items').delete().eq('id', itemId);
  } catch {
    // Graceful fallback
  }
}

export async function syncCalendarLogToSupabase(log: CalendarLog): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('calendar_logs').upsert({
      day: log.day,
      year_month: '2026-12',
      type: log.type,
      outfit_id: log.outfitId,
      outfit_title: log.outfitTitle,
      preview_image: log.previewImage,
    });
  } catch {
    // Fallback gracefully
  }
}

export async function syncPreferencesToSupabase(prefs: UserPreferences): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('user_preferences').upsert({
      id: 'default-user',
      name: prefs.name,
      styles: prefs.styles,
      colors: prefs.colors,
      categories: prefs.categories,
      occasions: prefs.occasions,
      location: prefs.location,
    });
  } catch {
    // Fallback gracefully
  }
}
