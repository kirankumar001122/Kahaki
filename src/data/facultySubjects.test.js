import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { FACULTY_SUBJECTS, teachesSubject } from './facultySubjects.js';

test('matches subjects within CMS specialisations without partial-word matches', () => {
  const member = { specialisations: ['Organic Chemistry', 'Business Studies — 2nd PUC', 'Kannada & Social Science'] };
  assert.equal(teachesSubject(member, ''), true);
  assert.equal(teachesSubject(member, 'Chemistry'), true);
  assert.equal(teachesSubject(member, 'Business Studies'), true);
  assert.equal(teachesSubject(member, 'Social Science'), true);
  assert.equal(teachesSubject(member, 'Physics'), false);
  assert.equal(teachesSubject({ specialisations: ['Mathematics'] }, 'Mathematic'), false);
});

test('a single profile matches all its listed subjects', () => {
  const member = { specialisations: ['Accountancy', 'Business Studies'] };
  assert.deepEqual(FACULTY_SUBJECTS.filter((subject) => teachesSubject(member, subject)), ['Business Studies', 'Accountancy']);
});
