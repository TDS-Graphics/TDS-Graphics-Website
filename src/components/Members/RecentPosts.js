import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

export default function RecentPosts({posts = [], authorPageUrl}) {
  if (posts.length === 0) {
    return null;
  }

  return (
    <section className={styles.recentPostsSection} aria-labelledby="recent-posts-heading">
      <div className={styles.recentPostsHeader}>
        <Heading as="h2" id="recent-posts-heading" className={styles.recentPostsTitle}>
          最近文章
        </Heading>
        {authorPageUrl && (
          <Link className={styles.viewAllLink} to={authorPageUrl}>
            查看全部 →
          </Link>
        )}
      </div>

      <ul className={styles.postList}>
        {posts.map((post) => (
          <li key={post.id} className={styles.postListItem}>
            <Link className={styles.postListLink} to={post.permalink}>
              {post.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
