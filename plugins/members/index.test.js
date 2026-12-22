const assert = require('node:assert/strict');
const {test} = require('node:test');
// Docusaurus skips eager MDX processor creation in tests; route generation stays real.
process.env.NODE_ENV = 'test';
const membersPlugin = require('./index');

test('member IDs cannot overwrite directory data or plugin context', async () => {
  const plugin = await membersPlugin({
    siteDir: process.cwd(),
    siteConfig: {baseUrl: '/TDS-Graphics-Website/', staticDirectories: [], markdown: {}},
  }, {});
  const files = new Map([['__plugin.json', {name: 'tdsg-members'}]]);
  const routes = [];
  const members = ['members', '__plugin'].map((id) => ({
    id,
    name: id,
    permalink: `/TDS-Graphics-Website/members/${id}/`,
    source: null,
  }));

  await plugin.allContentLoaded({
    allContent: {
      'tdsg-members': {default: members},
      'docusaurus-plugin-content-blog': {default: {blogPosts: []}},
    },
    actions: {
      async createData(name, data) {
        files.set(name, JSON.parse(data));
        return name;
      },
      addRoute(route) { routes.push(route); },
    },
  });

  assert.ok(Array.isArray(files.get(routes[0].modules.members)));
  assert.deepEqual(files.get('__plugin.json'), {name: 'tdsg-members'});
  assert.equal(files.get(routes[1].modules.member).id, 'members');
  assert.equal(files.get(routes[2].modules.member).id, '__plugin');
});

test('collects blog posts per member sorted by date, including co-authored posts and excluding unlisted', async () => {
  const plugin = await membersPlugin({
    siteDir: process.cwd(),
    siteConfig: {baseUrl: '/TDS-Graphics-Website/', staticDirectories: [], markdown: {}},
  }, {});
  const files = new Map();
  const routes = [];
  const members = [
    {id: 'Artichoke', name: 'Artichoke', permalink: '/TDS-Graphics-Website/members/Artichoke/', source: null},
    {id: 'Opoi', name: 'Opoi', permalink: '/TDS-Graphics-Website/members/Opoi/', source: null},
    {id: 'Memoria', name: 'Memoria', permalink: '/TDS-Graphics-Website/members/Memoria/', source: null},
  ];
  const blogPosts = [
    {
      id: 'older-post',
      metadata: {
        title: 'Older Post',
        permalink: '/TDS-Graphics-Website/blog/older',
        date: new Date('2026-09-01T00:00:00Z'),
        description: 'Older summary',
        tags: [{label: 'cg', permalink: '/TDS-Graphics-Website/blog/tags/cg'}],
        authors: [{key: 'Artichoke', page: {permalink: '/TDS-Graphics-Website/blog/authors/artichoke'}}],
        unlisted: false,
      },
    },
    {
      id: 'coauthored-post',
      metadata: {
        title: 'Co-authored Post',
        permalink: '/TDS-Graphics-Website/blog/coauthored',
        date: new Date('2026-10-15T00:00:00Z'),
        description: 'Co-authored summary',
        tags: [],
        authors: [
          {key: 'Artichoke', page: {permalink: '/TDS-Graphics-Website/blog/authors/artichoke'}},
          {key: 'Opoi', page: {permalink: '/TDS-Graphics-Website/blog/authors/opoi'}},
        ],
        unlisted: false,
      },
    },
    {
      id: 'unlisted-post',
      metadata: {
        title: 'Hidden Draft',
        permalink: '/TDS-Graphics-Website/blog/hidden',
        date: new Date('2026-12-01T00:00:00Z'),
        description: 'Should not appear',
        tags: [],
        authors: [{key: 'Artichoke'}],
        unlisted: true,
      },
    },
  ];

  await plugin.allContentLoaded({
    allContent: {
      'tdsg-members': {default: members},
      'docusaurus-plugin-content-blog': {default: {blogPosts}},
    },
    actions: {
      async createData(name, data) {
        files.set(name, JSON.parse(data));
        return name;
      },
      addRoute(route) { routes.push(route); },
    },
  });

  const artichoke = files.get('member-Artichoke.json');
  assert.equal(artichoke.authorPageUrl, '/TDS-Graphics-Website/blog/authors/artichoke');
  assert.deepEqual(
    artichoke.posts.map((p) => p.id),
    ['coauthored-post', 'older-post'],
  );

  const opoi = files.get('member-Opoi.json');
  assert.equal(opoi.authorPageUrl, '/TDS-Graphics-Website/blog/authors/opoi');
  assert.deepEqual(opoi.posts.map((p) => p.id), ['coauthored-post']);

  const memoria = files.get('member-Memoria.json');
  assert.equal(memoria.authorPageUrl, null);
  assert.deepEqual(memoria.posts, []);
});
