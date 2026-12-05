const normalize = (value, locale) => value.normalize('NFC').toLocaleLowerCase(locale).trim();

export function createProjectQuery(projects, locale) {
  const collator = new Intl.Collator(locale, { sensitivity: 'base' });
  const indexed = projects.map(project => ({
    ...project,
    text: normalize([project.title, project.subtitle, project.description, ...project.technologies].filter(Boolean).join(' '), locale),
  }));

  return function query({ search = '', technology, category, status, sort }) {
    const terms = normalize(search, locale).split(/\s+/).filter(Boolean);
    const matches = indexed.filter(project =>
      (!technology || project.technologies.includes(technology)) &&
      (!category || project.category === category) &&
      (!status || project.status === status) &&
      terms.every(term => project.text.includes(term)));
    if (sort === 'name-asc' || sort === 'name-desc') {
      const direction = sort === 'name-asc' ? 1 : -1;
      matches.sort((a, b) => direction * collator.compare(a.title, b.title) || a.id.localeCompare(b.id));
    }
    return matches.map(project => project.id);
  };
}
