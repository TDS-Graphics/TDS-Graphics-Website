const fs = require('node:fs/promises');
const path = require('node:path');
const {extractExcerptFromMarkdown} = require('./extract');

function resolveSiteSource(source, siteDir) {
  if (!source) {
    return null;
  }
  if (source.startsWith('@site/')) {
    return path.join(siteDir, source.slice('@site/'.length));
  }
  return path.isAbsolute(source) ? source : path.join(siteDir, source);
}

module.exports = function blogExcerptsPlugin(context) {
  const {siteDir} = context;

  return {
    name: 'tdsg-blog-excerpts',
    async allContentLoaded({allContent, actions: {setGlobalData}}) {
      const blogPosts = allContent?.['docusaurus-plugin-content-blog']?.default?.blogPosts ?? [];
      const excerpts = {};

      await Promise.all(
        blogPosts.map(async (post) => {
          const {metadata} = post ?? {};
          if (!metadata?.permalink) {
            return;
          }

          const frontMatterDesc = metadata.frontMatter?.description;
          if (typeof frontMatterDesc === 'string' && frontMatterDesc.trim()) {
            excerpts[metadata.permalink] = frontMatterDesc.trim();
            return;
          }

          if (metadata.hasTruncateMarker && metadata.description) {
            excerpts[metadata.permalink] = metadata.description.trim();
            return;
          }

          const filePath = resolveSiteSource(metadata.source, siteDir);
          if (filePath) {
            try {
              const raw = await fs.readFile(filePath, 'utf8');
              const extracted = extractExcerptFromMarkdown(raw);
              if (extracted) {
                excerpts[metadata.permalink] = extracted;
                return;
              }
            } catch {
              // Fall back to Docusaurus metadata description if file cannot be read.
            }
          }

          if (metadata.description) {
            excerpts[metadata.permalink] = metadata.description;
          }
        }),
      );

      setGlobalData({excerpts});
    },
  };
};
