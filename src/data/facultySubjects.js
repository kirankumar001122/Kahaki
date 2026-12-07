export const FACULTY_SUBJECTS = [
  'Physics',
  'Chemistry',
  'Mathematics',
  'Economics',
  'Business Studies',
  'Accountancy',
  'English',
  'Social Science',
];

export function teachesSubject(faculty, subject) {
  if (!subject) return true;
  const pattern = new RegExp(`\\b${subject.replace(/\s+/g, '\\s+')}\\b`, 'i');
  return faculty.specialisations.some((specialisation) => pattern.test(specialisation));
}
