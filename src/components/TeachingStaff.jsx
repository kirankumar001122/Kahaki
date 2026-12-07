import { useState } from 'react';
import { ChevronDown, GraduationCap, ListChecks, Sparkles } from 'lucide-react';
import { DEFAULT_TEACHING_STAFF } from '../data/teachingStaff';
import { FACULTY_SUBJECTS, teachesSubject } from '../data/facultySubjects';
import { usePublishedContent } from '../hooks/usePublishedContent';
import './TeachingStaff.css';

function FacultyProfile({ faculty }) {
  const photograph = faculty.photograph?.trim();
  const isNaveen = faculty.full_name.trim().toLowerCase().startsWith('naveen kumar');
  return (
    <article className="staff-profile">
      <div className="staff-profile__identity">
        <div className="staff-profile__portrait">
          {photograph ? (
            <img
              src={photograph}
              alt={`${faculty.full_name} portrait`}
              className="staff-profile__portrait-image"
              loading="lazy"
            />
          ) : (
            <span className="staff-profile__portrait-placeholder" role="img" aria-label={`Photograph unavailable for ${faculty.full_name}`}>
              Photograph unavailable
            </span>
          )}
        </div>
        <div className="staff-profile__identity-copy">
          <p className="staff-profile__eyebrow">Teaching Faculty</p>
          <h3>{faculty.full_name}</h3>
          <p className="staff-profile__designation">{faculty.designation}</p>
          <p className="staff-profile__institution">{faculty.institution}</p>
        </div>
        <div className="staff-profile__experience" aria-label={`${faculty.experience_years} ${faculty.experience_years === 1 ? 'year' : 'years'} of teaching experience`}>
          <strong>{faculty.experience_years}</strong>
          <span>{faculty.experience_years === 1 ? 'Year' : 'Years'} of<br />Teaching Experience</span>
        </div>
      </div>

      <div className="staff-profile__details">
        <div className="staff-profile__detail-grid">
          <section>
            <h4><GraduationCap size={18} /> Educational Qualifications</h4>
            <ul className="staff-profile__list">
              {faculty.qualifications.map((qualification) => <li key={qualification}>{qualification}</li>)}
            </ul>
          </section>
          <section>
            <h4><ListChecks size={18} /> Subject Specialisations</h4>
            <ul className="staff-profile__list">
              {faculty.specialisations.map((specialisation) => <li key={specialisation}>{specialisation}</li>)}
            </ul>
          </section>
        </div>

        <section className="staff-profile__copy">
          <h4><Sparkles size={18} /> Professional Profile</h4>
          <p>{faculty.professional_profile}</p>
          {isNaveen && (
            <p className="staff-profile__achievement">
              <strong>Achievement:</strong> State Second Topper in M.Tech
            </p>
          )}
          {faculty.teaching_methodology && <><h4>Teaching Approach</h4><p>{faculty.teaching_methodology}</p></>}
          {faculty.additional_achievements && <p>{faculty.additional_achievements}</p>}
        </section>
      </div>
    </article>
  );
}

const STAFF_ORDER = [
  'vasanth kumar',
  'aruna g',
  'arun',
  'shrikanth',
  'vasanth',
  'ganesh',
  'anil',
];

function staffIdentityKey(name) {
  const normalized = name.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  return normalized.startsWith('anil') ? 'anil' : normalized;
}

function staffOrderIndex(name) {
  const normalized = name.trim().toLowerCase();
  const index = STAFF_ORDER.findIndex((entry) => normalized === entry || normalized.startsWith(`${entry} `));
  return index === -1 ? STAFF_ORDER.length : index;
}

export default function TeachingStaff() {
  const [expanded, setExpanded] = useState(false);
  const [subject, setSubject] = useState('');
  const { faculty, facultySource } = usePublishedContent();
  const availableStaff = facultySource === 'fallback'
    ? DEFAULT_TEACHING_STAFF.filter((member) => member.status === 'published' && staffIdentityKey(member.full_name) !== 'vasanth')
    : faculty;
  const staff = [...availableStaff].sort((a, b) => {
    const orderDifference = staffOrderIndex(a.full_name) - staffOrderIndex(b.full_name);
    return orderDifference || (a.display_order || 0) - (b.display_order || 0);
  });
  const filteredStaff = staff.filter((member) => teachesSubject(member, subject));

  return (
    <section id="teaching-staff" className="teaching-staff section">
      <div className="container">
        <div className="teaching-staff__intro fade-in">
          <p className="section-label">Our Educators</p>
          <h2 className="section-title">Our Teaching Staff</h2>
          <p>Meet our experienced and dedicated educators committed to guiding students towards academic excellence.</p>
        </div>

        <div className={`teaching-staff__accordion ${expanded ? 'is-expanded' : ''}`}>
          <button
            type="button"
            className="teaching-staff__trigger"
            aria-expanded={expanded}
            aria-controls="teaching-staff-profiles"
            onClick={() => setExpanded((isOpen) => !isOpen)}
          >
            <span>
              <span className="teaching-staff__trigger-label">Meet Our Teaching Staff</span>
              <span className="teaching-staff__trigger-hint">{expanded ? 'Hide faculty profiles' : 'Explore faculty profiles'}</span>
            </span>
            <ChevronDown size={22} aria-hidden="true" />
          </button>
          <div
            id="teaching-staff-profiles"
            className="teaching-staff__content"
            role="region"
            aria-label="Teaching staff profiles"
            aria-hidden={!expanded}
          >
            <label className="teaching-staff__filter">
              <span>Filter by subject</span>
              <select value={subject} onChange={(event) => setSubject(event.target.value)} tabIndex={expanded ? 0 : -1}>
                <option value="">All Faculty</option>
                {FACULTY_SUBJECTS.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <div className="teaching-staff__profiles">
              {facultySource === 'loading' ? <p className="teaching-staff__state">Loading faculty profiles...</p>
                : filteredStaff.length === 0 ? <p className="teaching-staff__state" role="status">No published faculty found for {subject || 'this selection'}.</p>
                  : <div key={subject} className="teaching-staff__results">
                    {filteredStaff.map((member) => <FacultyProfile key={member.id || member.full_name} faculty={member} />)}
                  </div>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
