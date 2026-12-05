const normalize = (value, locale) =>
  value.normalize('NFC').toLocaleLowerCase(locale).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export function buildSkillSearch(skills, branches, locale) {
  const titles = new Map(branches.map(branch => [branch.id, branch.title]));
  const records = skills.map(skill => {
    const branch = titles.get(skill.branch);
    return {
      skill,
      text: normalize([skill.name[locale], skill.name.en, branch[locale], branch.en, ...skill.aliases].join(' '), locale),
    };
  });
  return (query, level) => {
    const terms = normalize(query, locale).split(' ').filter(Boolean);
    return records.filter(({ skill, text }) =>
      (!level || skill.level === level) && terms.every(term => text.includes(term))).map(row => row.skill);
  };
}
