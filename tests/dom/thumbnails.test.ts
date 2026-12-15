// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { findThumbnailAnchors, videoIdOfThumbnail } from '../../src/dom/thumbnails';

function lockup(html: string): HTMLElement {
  const root = document.createElement('div');
  root.innerHTML = html;
  return root;
}

describe('findThumbnailAnchors', () => {
  it('finds the thumbnail link (anchor wrapping yt-thumbnail-view-model), not the title link', () => {
    const root = lockup(`
      <yt-lockup-view-model>
        <a id="thumb" href="/watch?v=AAA"><yt-thumbnail-view-model></yt-thumbnail-view-model></a>
        <yt-lockup-metadata-view-model>
          <h3><a id="title" href="/watch?v=AAA">Title</a></h3>
        </yt-lockup-metadata-view-model>
      </yt-lockup-view-model>`);
    const anchors = findThumbnailAnchors(root);
    expect(anchors).toHaveLength(1);
    expect(anchors[0]!.id).toBe('thumb');
  });

  it('skips ad lockups', () => {
    const root = lockup(`
      <yt-lockup-view-model>
        <ad-badge-view-model></ad-badge-view-model>
        <a href="/watch?v=BBB"><yt-thumbnail-view-model></yt-thumbnail-view-model></a>
      </yt-lockup-view-model>`);
    expect(findThumbnailAnchors(root)).toHaveLength(0);
  });

  it('skips ads whose badge sits in the outer card, outside a nested lockup (B4)', () => {
    const root = lockup(`
      <ytd-rich-item-renderer>
        <ad-badge-view-model></ad-badge-view-model>
        <yt-lockup-view-model>
          <a href="/watch?v=BBB"><yt-thumbnail-view-model></yt-thumbnail-view-model></a>
        </yt-lockup-view-model>
      </ytd-rich-item-renderer>`);
    expect(findThumbnailAnchors(root)).toHaveLength(0);
  });

  it('skips the playlist header cover (B4)', () => {
    const root = lockup(`
      <ytd-playlist-header-renderer>
        <div><a href="/watch?v=FIRST&list=WL"><img></a></div>
      </ytd-playlist-header-renderer>`);
    expect(findThumbnailAnchors(root)).toHaveLength(0);
  });

  it('does not double-pick anchors that already have a button', () => {
    const root = lockup(
      `<a href="/watch?v=CCC" data-ymw="1"><yt-thumbnail-view-model></yt-thumbnail-view-model><button class="ymw-mark-btn"></button></a>`,
    );
    expect(findThumbnailAnchors(root)).toHaveLength(0);
  });

  it('re-picks a decorated anchor whose button YouTube dropped (B1)', () => {
    const root = lockup(
      `<a href="/watch?v=CCC" data-ymw="1"><yt-thumbnail-view-model></yt-thumbnail-view-model></a>`,
    );
    expect(findThumbnailAnchors(root)).toHaveLength(1);
  });

  it('also matches legacy thumbnails (yt-image inside anchor)', () => {
    const root = lockup(`<a href="/watch?v=DDD"><yt-image><img src="x"></yt-image></a>`);
    expect(findThumbnailAnchors(root)).toHaveLength(1);
  });

  it('matches the inline preview link, which only holds a player and plain images (B2)', () => {
    const root = lockup(
      `<ytd-video-preview><a href="/watch?v=PPP"><div><img src="x"></div></a></ytd-video-preview>`,
    );
    expect(findThumbnailAnchors(root)).toHaveLength(1);
  });

  it('skips description links with a tiny icon and chapter entries (B1, B4)', () => {
    const root = lockup(`
      <ytd-text-inline-expander>
        <a href="/watch?v=DESC"><span><img class="ytAttributedStringImageElement"></span> • Another video</a>
      </ytd-text-inline-expander>
      <ytd-macro-markers-list-item-renderer>
        <a href="/watch?v=SAME&t=60s"><yt-img-shadow><img></yt-img-shadow><h3>Chapter</h3></a>
      </ytd-macro-markers-list-item-renderer>`);
    expect(findThumbnailAnchors(root)).toHaveLength(0);
  });
});

describe('videoIdOfThumbnail', () => {
  it('extracts the id from the anchor href', () => {
    const a = document.createElement('a');
    a.setAttribute('href', '/watch?v=AAA&t=1');
    expect(videoIdOfThumbnail(a)).toBe('AAA');
  });
});
