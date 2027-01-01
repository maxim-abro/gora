// Keep the migration journal first. Only the test harness uses an isolated prefix.
const domains = [
  'accounts',
  'admin',
  'legal',
  'progress',
  'inventory',
  'choices',
  'reaction',
  'memory',
  'ascent',
  'catalog',
  'interface_quiz',
  'franchises',
  'ai',
  'analytics',
  'operations',
];

export function applicationSchemas(root = 'public') {
  if (root !== 'public' && !/^test_[0-9a-f]{20}$/.test(root))
    throw new Error('Invalid GORA schema');
  return [root, ...domains.map((name) => (root === 'public' ? name : root + '_' + name))];
}
