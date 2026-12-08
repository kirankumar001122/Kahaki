-- Run after the existing faculty migrations, using the Supabase SQL editor.
begin;

-- Serialize the identity check and insert; refuse to guess if duplicates exist.
lock table public.faculty in share row exclusive mode;
do $$
declare
  matches integer;
begin
  select count(*) into matches from public.faculty
  where regexp_replace(upper(full_name), '[^A-Z0-9]', '', 'g') = 'ASHWINIM';

  if matches > 1 then
    raise exception 'Multiple Ashwini M records exist; resolve them before running this migration';
  elsif matches = 0 then
    insert into public.faculty (
      full_name, photograph, designation, institution, qualifications, specialisations,
      experience_years, professional_profile, teaching_methodology, additional_achievements,
      status, display_order
    ) values (
      'ASHWINI M', '/images/teachers/ashmini.PNG', 'Mathematics Faculty',
      'KHAKI ACADEMY ' || chr(8212) || ' EXCELLENCE IN EDUCATION',
      array['M.Sc. Mathematics', 'B.Ed.'], array['Mathematics'], 4,
      'Ashwini M is a dedicated Mathematics educator with an M.Sc. in Mathematics and a B.Ed. qualification. With 4 years of teaching experience, she focuses on building strong mathematical foundations, improving problem-solving skills, and making mathematical concepts easy to understand.',
      '', '', 'published', 15
    );
  else
    update public.faculty
    set full_name = 'ASHWINI M',
        photograph = '/images/teachers/ashmini.PNG',
        designation = 'Mathematics Faculty',
        institution = 'KHAKI ACADEMY ' || chr(8212) || ' EXCELLENCE IN EDUCATION',
        qualifications = array['M.Sc. Mathematics', 'B.Ed.'],
        specialisations = case when exists (
          select 1 from unnest(specialisations) as subject where subject ~* '\mmathematics\M'
        ) then specialisations else array_append(specialisations, 'Mathematics') end,
        experience_years = 4,
        professional_profile = 'Ashwini M is a dedicated Mathematics educator with an M.Sc. in Mathematics and a B.Ed. qualification. With 4 years of teaching experience, she focuses on building strong mathematical foundations, improving problem-solving skills, and making mathematical concepts easy to understand.',
        status = 'published'
    where regexp_replace(upper(full_name), '[^A-Z0-9]', '', 'g') = 'ASHWINIM';
  end if;
end $$;

-- Correct only known academy subtitles, leaving other institution names untouched.
update public.faculty
set institution = 'KHAKI ACADEMY ' || chr(8212) || ' ACADEMY OF EXCELLENCE'
where institution in ('KHAKI ACADEMY - ACADEMY OF EXCELLENCE', 'KHAKI ACADEMY ? ACADEMY OF EXCELLENCE');

update public.faculty
set designation = 'Expert Faculty ' || chr(8212) || ' 2nd PUC Organic Chemistry'
where upper(full_name) = 'GANESH' and designation = 'Expert Faculty ? 2nd PUC Organic Chemistry';

update public.faculty
set professional_profile = replace(professional_profile, 'students? Hindi', 'students' || chr(8217) || ' Hindi')
where regexp_replace(upper(full_name), '[^A-Z0-9]', '', 'g') = 'MUBARAKMA'
  and professional_profile like '%students? Hindi%';

update public.faculty
set teaching_methodology = replace(teaching_methodology, 'students? confidence', 'students' || chr(8217) || ' confidence')
where upper(full_name) = 'ARUNA G' and teaching_methodology like '%students? confidence%';

update public.faculty
set additional_achievements = 'Empowering learners through knowledge, clarity, and academic excellence.'
where upper(full_name) = 'ANIL V'
  and additional_achievements in (
    'KHAKI ACADEMY ' || chr(8212) || ' ACADEMY OF EXCELLENCE. Empowering learners through knowledge, clarity, and academic excellence.',
    'KHAKI ACADEMY ? ACADEMY OF EXCELLENCE. Empowering learners through knowledge, clarity, and academic excellence.'
  );

commit;
