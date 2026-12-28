import { skillCategories } from './skills';

describe('skillCategories', () => {
  it('gives every group a name and at least one skill', () => {
    for (const { name, skills } of skillCategories) {
      expect(name).not.toBe('');
      expect(skills.length).toBeGreaterThan(0);
    }
  });

  it('names each skill once', () => {
    const all = skillCategories.flatMap(({ skills }) => skills);
    expect(new Set(all).size).toBe(all.length);
  });

  it('leads with AI and LLMs', () => {
    expect(skillCategories[0]?.id).toBe('ai');
  });
});
