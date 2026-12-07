-- Run after supabase_migration.sql. Insert missing profiles and update selected legacy fields.
begin;

insert into public.faculty (
  full_name, photograph, designation, institution, qualifications, specialisations,
  experience_years, professional_profile, teaching_methodology, additional_achievements,
  status, display_order
)
select v.full_name, v.photograph, v.designation, v.institution, v.qualifications, v.specialisations,
  v.experience_years, v.professional_profile, v.teaching_methodology, v.additional_achievements,
  'published', v.display_order
from (values
  ('ANJANEYALU D N', '/images/teachers/anjaneyulu.PNG', 'Senior Economics Faculty',
   'KHAKI ACADEMY - ACADEMY OF EXCELLENCE', array['M.A. Economics', 'B.Ed.'], array['Economics'], 18,
   'An experienced Economics faculty member specialising in effective teaching, conceptual understanding, and academic excellence. Committed to guiding students towards strong subject knowledge and outstanding academic performance.',
   '', '18 years of experience in PU College education.', 12),
  ('THARUN KUMAR R', '/images/teachers/tharunkumar.PNG', 'Commerce Faculty',
   'KHAKI ACADEMY - ACADEMY OF EXCELLENCE', array['B.Com', 'M.Com (Pursuing)', 'CMA Foundation - Completed'], array['Accountancy', 'Business Studies'], 1,
   'A dedicated Commerce educator focused on building strong conceptual understanding and practical knowledge in Accountancy and Business Studies, helping students achieve academic excellence.',
   '', 'Secured 1st Place in Commerce Club.', 13),
  ('SAI KEERTHANA H', '/images/teachers/keeerthana.jpeg', 'English & Social Science Faculty',
   'KHAKI ACADEMY - ACADEMY OF EXCELLENCE', array['Bachelor of Commerce (B.Com)'], array['English', 'Social Science'], 1,
   'A dedicated educator committed to developing students’ English language skills, strengthening subject knowledge, and creating an engaging learning environment that supports academic growth.',
   '', '', 14),
  ('HARISH R', '/images/HARISH R.PNG', 'Computer Instructor & Marketing Executive',
   'KHAKI ACADEMY - ACADEMY OF EXCELLENCE', array['Master of Business Administration (MBA)'], array['Computer Education', 'Digital Skills Training', 'Student Guidance', 'Marketing & Business Development'], 3,
   'Harish R is a dedicated Computer Instructor and Marketing Team member with an MBA qualification and three years of professional experience. He focuses on practical computer education, student support, marketing activities, and institutional development.',
   'At KHAKI ACADEMY, he contributes to developing students’ digital skills while supporting the academy’s marketing and growth initiatives.', '', 10),
  ('BHARATHI S', '/images/BHARATHI S.PNG', 'Mathematics, Science & Computer Science Faculty',
   'KHAKI ACADEMY - ACADEMY OF EXCELLENCE', array['M.Sc. in Mathematics'], array['Mathematics', 'General Science', 'Computer Science'], 1,
   'Bharathi S is a dedicated educator specialising in Mathematics, Science and Computer Science. With a postgraduate qualification in Mathematics and a student-focused teaching approach, she aims to simplify concepts, strengthen fundamentals and support students’ academic development.',
   'At KHAKI ACADEMY, she is committed to delivering quality education through clear explanations and practical learning.', '', 11)
) as v(full_name, photograph, designation, institution, qualifications, specialisations,
       experience_years, professional_profile, teaching_methodology, additional_achievements, display_order)
where not exists (
  select 1 from public.faculty f
  where regexp_replace(upper(f.full_name), '[^A-Z0-9]', '', 'g')
      = regexp_replace(upper(v.full_name), '[^A-Z0-9]', '', 'g')
);

update public.faculty
set specialisations = array_append(specialisations, 'Chemistry')
where regexp_replace(upper(full_name), '[^A-Z0-9]', '', 'g') = 'NIKHATHAYESHA'
  and not exists (select 1 from unnest(specialisations) as s where s ~* '\mchemistry\M');

update public.faculty
set specialisations = array_append(specialisations, 'Business Studies')
where regexp_replace(upper(full_name), '[^A-Z0-9]', '', 'g') = 'ARUNAG'
  and not exists (select 1 from unnest(specialisations) as s where s ~* '\mbusiness\s+studies\M');

-- Preserve the portrait previously shown by the public profile.
update public.faculty
set photograph = '/images/teachers/NIKHATH AYESHA-white.PNG',
    experience_years = case
      when experience_years = 0 and professional_profile = 'Nikhath Ayesha is a dedicated educator with a postgraduate qualification in Chemistry, committed to fostering scientific curiosity, mathematical understanding, and academic excellence among students.'
      then 5 else experience_years end
where regexp_replace(upper(full_name), '[^A-Z0-9]', '', 'g') = 'NIKHATHAYESHA'
  and photograph = '/images/teachers/NIKHATH AYESHA.PNG';

-- Move the old public-only profile overrides into the CMS for the known legacy rows.
update public.faculty
set designation = 'HR & Finance Executive | Computer & Soft Skills Trainer',
    institution = 'KHAKI ACADEMY — ACADEMY OF EXCELLENCE',
    specialisations = specialisations || array['Human Resource Management', 'Finance & Administration'],
    experience_years = 5,
    professional_profile = 'Anil V is an MBA-qualified professional with five years of experience in administration, finance, HR management and academic training. He combines management expertise with practical teaching skills, focusing on effective administration, computer education, communication skills and students’ overall development.',
    teaching_methodology = 'At KHAKI ACADEMY, he contributes to efficient institutional management while delivering practical, student-focused training that enhances learners’ knowledge, confidence and professional skills.',
    additional_achievements = 'KHAKI ACADEMY — ACADEMY OF EXCELLENCE. Empowering learners through knowledge, clarity, and academic excellence.'
where regexp_replace(upper(full_name), '[^A-Z0-9]', '', 'g') = 'ANILV'
  and designation = 'Computer, Soft Skills & Academic Trainer'
  and experience_years = 0
  and professional_profile = 'Anil V is a dedicated trainer with an MBA qualification, specialising in computer education, soft skills development, Kannada, and Social Science.'
  and specialisations = array['Computer Education', 'Soft Skills Training', 'Kannada', 'Social Science'];

commit;
