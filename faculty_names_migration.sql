-- Remove full stops only from faculty names; preserve each record and its other fields.
update public.faculty
set full_name = trim(regexp_replace(replace(full_name, '.', ' '), '\s+', ' ', 'g'))
where full_name like '%.%';
