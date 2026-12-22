import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import {useBlogPost} from '@docusaurus/plugin-content-blog/client';
import Heading from '@theme/Heading';
import BlogPostItemContainer from '@theme/BlogPostItem/Container';
import BlogPostItemHeader from '@theme/BlogPostItem/Header';
import BlogPostItemContent from '@theme/BlogPostItem/Content';
import BlogPostItemFooter from '@theme/BlogPostItem/Footer';
import styles from './styles.module.css';

function formatDate(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function MinimalBlogPostListItem({className}) {
  const {metadata, assets} = useBlogPost();
  const pluginData = usePluginData('tdsg-blog-excerpts');
  const summary = pluginData?.excerpts?.[metadata.permalink] ?? metadata.description ?? '';

  const authors = metadata.authors ?? [];
  const tags = metadata.tags ?? [];

  return (
    <article className={clsx(styles.listItem, className)}>
      <div className={styles.headerRow}>
        <Heading as="h2" className={styles.title}>
          <Link className={styles.titleLink} to={metadata.permalink}>
            {metadata.title}
          </Link>
        </Heading>
        <time className={styles.date} dateTime={metadata.date}>
          {formatDate(metadata.date)}
        </time>
      </div>

      {summary && <p className={styles.summary}>{summary}</p>}

      {(authors.length > 0 || tags.length > 0) && (
        <div className={styles.metaRow}>
          {authors.length > 0 && (
            <div className={styles.authors} aria-label="作者">
              {authors.map((author, index) => {
                const authorHref = author.page?.permalink ?? author.url;
                const imageUrl = assets?.authorsImageUrls?.[index] ?? author.imageURL;
                const label = author.name ?? author.key ?? '作者';
                const avatar = imageUrl ? (
                  <img
                    className={styles.authorAvatar}
                    src={imageUrl}
                    alt={label}
                    width={24}
                    height={24}
                    loading="lazy"
                  />
                ) : (
                  <span className={styles.authorFallback} aria-label={label}>
                    {label.slice(0, 1).toUpperCase()}
                  </span>
                );

                return authorHref ? (
                  <Link
                    key={author.key ?? author.name ?? index}
                    className={styles.authorLink}
                    to={authorHref}
                    title={label}
                    aria-label={label}
                  >
                    {avatar}
                  </Link>
                ) : (
                  <span
                    key={author.key ?? author.name ?? index}
                    className={styles.authorItem}
                    title={label}
                  >
                    {avatar}
                  </span>
                );
              })}
            </div>
          )}

          {tags.length > 0 && (
            <ul className={styles.tags} aria-label="标签">
              {tags.map((tag) => (
                <li key={tag.permalink}>
                  <Link className={styles.tagLink} to={tag.permalink}>
                    #{tag.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  );
}

export default function BlogPostItem({children, className}) {
  const {isBlogPostPage} = useBlogPost();

  if (!isBlogPostPage) {
    return <MinimalBlogPostListItem className={className} />;
  }

  return (
    <BlogPostItemContainer className={className}>
      <BlogPostItemHeader />
      <BlogPostItemContent>{children}</BlogPostItemContent>
      <BlogPostItemFooter />
    </BlogPostItemContainer>
  );
}
