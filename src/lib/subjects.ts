export type SubjectId = 'toan' | 'ly' | 'anh' | 'chung';

export const SUBJECTS: Record<SubjectId, { ten: string; mau: string }> = {
  chung: { ten: 'Chiến thuật', mau: '#7C5CFF' },
  toan: { ten: 'Toán', mau: '#22D3EE' },
  ly: { ten: 'Vật lý', mau: '#4ADE80' },
  anh: { ten: 'Tiếng Anh', mau: '#FF4D8D' },
};

export const SUBJECT_IDS = Object.keys(SUBJECTS) as SubjectId[];

/** Môn lấy từ thư mục đầu của id bài (`toan/abc` → `toan`); lạ thì xếp vào `chung`. */
export function subjectOf(id: string): SubjectId {
  const head = id.split('/')[0];
  return (SUBJECT_IDS as string[]).includes(head) ? (head as SubjectId) : 'chung';
}
