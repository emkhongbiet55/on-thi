export type KindId = 'vact' | 'thpt-toan' | 'thpt-ly' | 'thpt-anh';

export interface Kind {
  id: KindId;
  /** Tên đầy đủ */
  ten: string;
  /** Tên ngắn cho chip/nhãn */
  tenNgan: string;
  /** Thời lượng mặc định (phút) */
  phut: number;
  /** Màu nhận diện */
  mau: string;
}

export const KINDS: Record<KindId, Kind> = {
  vact: { id: 'vact', ten: 'ĐGNL V-ACT', tenNgan: 'V-ACT', phut: 150, mau: '#7C5CFF' },
  'thpt-toan': { id: 'thpt-toan', ten: 'THPT Toán', tenNgan: 'Toán', phut: 90, mau: '#22D3EE' },
  'thpt-ly': { id: 'thpt-ly', ten: 'THPT Vật lý', tenNgan: 'Vật lý', phut: 50, mau: '#4ADE80' },
  'thpt-anh': { id: 'thpt-anh', ten: 'THPT Tiếng Anh', tenNgan: 'Tiếng Anh', phut: 50, mau: '#FF4D8D' },
};

export const KIND_IDS = Object.keys(KINDS) as KindId[];

export function isKindId(s: string): s is KindId {
  return Object.hasOwn(KINDS, s);
}
