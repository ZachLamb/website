import { skillCategories } from './skills';

describe('skillCategories', () => {
  it('should have 4 categories', () => {
    expect(skillCategories).toHaveLength(4);
  });

  it('each category should have id, name, and non-empty skills array', () => {
    skillCategories.forEach((category) => {
      expect(category).toHaveProperty('id');
      expect(category).toHaveProperty('name');
      expect(Array.isArray(category.skills)).toBe(true);
      expect(category.skills.length).toBeGreaterThan(0);
      category.skills.forEach((skill) => {
        expect(skill).toHaveProperty('name');
      });
    });
  });

  it('should give years for tools but not for practices', () => {
    skillCategories.forEach(({ id, skills }) => {
      skills.forEach(({ years }) => {
        if (id === 'practices') expect(years).toBeUndefined();
        else expect(years).toBeGreaterThan(0);
      });
    });
  });

  it('should include Frontend, Backend, Tools and infrastructure, and Leadership and practices', () => {
    const names = skillCategories.map((c) => c.name);
    expect(names).toContain('Frontend');
    expect(names).toContain('Backend');
    expect(names).toContain('Tools and infrastructure');
    expect(names).toContain('Leadership and practices');
  });

  it('Frontend should include React and TypeScript', () => {
    const frontend = skillCategories.find((c) => c.id === 'frontend');
    const names = frontend?.skills.map((s) => s.name) ?? [];
    expect(names).toContain('React');
    expect(names).toContain('TypeScript');
  });
});
