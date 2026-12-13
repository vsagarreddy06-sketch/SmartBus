export const maleStudentPhotoFallback =
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80';

export const femaleStudentPhotoFallback =
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80';

const MALE_FIRST_NAMES = new Set([
  'rahul',
  'saiteja',
  'sai teja',
]);

export function isMaleStudent(student) {
  const name = String(student?.name || '').toLowerCase();
  return [...MALE_FIRST_NAMES].some((token) =>
    name.includes(token) ||
    name.includes(token.replace('teja', 'teja'))
  );
}

export function getStudentPhoto(student) {
  if (!student) return femaleStudentPhotoFallback;
  if (isMaleStudent(student)) return maleStudentPhotoFallback;

  const recordedPhoto = String(student.photo || '');
  if (recordedPhoto.includes('photo-1500000000') || recordedPhoto.includes('photo-15000000000')) {
    return femaleStudentPhotoFallback;
  }
  return recordedPhoto || femaleStudentPhotoFallback;
}
