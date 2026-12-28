import { postMarkdown } from './markdown';
import type { Post } from './posts';
import { formatDate } from './text';

/** The Markdown copy of one post: its title, a byline line and the text. */
export function markdownFor(post: Post): string {
  const { title, heading, author, publishedOn, tags, canonicalUrl } = post.data;
  const byline = `_by ${author} on ${formatDate(publishedOn)}${tags.length ? ` · ${tags.join(', ')}` : ''}_`;
  const origin = canonicalUrl ? `_Originally published at ${canonicalUrl}_\n\n` : '';
  return `# ${heading ?? title}\n\n${byline}\n\n${origin}${postMarkdown(post.body ?? '')}`;
}
