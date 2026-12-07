import { useEffect, useState } from 'react';

export function usePublishedContent() {
  const [content, setContent] = useState({ sections: [], courses: [], videos: [], testimonials: [], faculty: [], facultySource: 'loading' });

  useEffect(() => {
    let active = true;
    fetch('/api/content')
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error('Content unavailable'))))
      .then((json) => {
        if (!json.ok || !Array.isArray(json.faculty)) throw new Error('Invalid published content response');
        if (active) setContent({
          sections: Array.isArray(json.sections) ? json.sections : [],
          courses: Array.isArray(json.courses) ? json.courses : [],
          videos: Array.isArray(json.videos) ? json.videos : [],
          testimonials: Array.isArray(json.testimonials) ? json.testimonials : [],
          faculty: Array.isArray(json.faculty) ? json.faculty : [],
          facultySource: 'cms',
        });
      })
      .catch((error) => {
        // The public site keeps its bundled content when CMS content is unavailable.
        console.warn('Published content unavailable:', error.message);
        if (active) setContent((previous) => ({ ...previous, facultySource: 'fallback' }));
      });
    return () => { active = false; };
  }, []);

  return content;
}

export function findPublishedSection(sections, pageKey, sectionKey) {
  return sections.find((section) => section.page_key === pageKey && section.section_key === sectionKey) || null;
}
