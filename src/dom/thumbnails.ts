// src/dom/thumbnails.ts
import { extractVideoId } from '../page/pageScope';

export const DECORATED_ATTR = 'data-ymw';

/**
 * B1: YouTube's thumbnail component (or legacy yt-image), or any link inside the inline preview. Not a bare
 * <img>: description links carry a tiny YouTube icon and chapter entries a plain image.
 */
function isThumbnailAnchor(a: Element): boolean {
  return !!a.closest('ytd-video-preview') || !!a.querySelector('yt-thumbnail-view-model, yt-image');
}

function isInsideAd(a: Element): boolean {
  // Outermost card first: the ad badge can sit outside a nested lockup (B4).
  const card = a.closest('ytd-rich-item-renderer') ?? a.closest('yt-lockup-view-model');
  return !!card?.querySelector('ad-badge-view-model');
}

export function findThumbnailAnchors(root: ParentNode): HTMLAnchorElement[] {
  const out: HTMLAnchorElement[] = [];
  const anchors = root.querySelectorAll<HTMLAnchorElement>('a[href*="/watch?v="]');
  for (const a of anchors) {
    // Re-inject if YouTube re-rendered the anchor's children and dropped our button (B1).
    if (a.querySelector(':scope > .ymw-mark-btn')) continue;
    if (!isThumbnailAnchor(a)) continue;
    if (isInsideAd(a)) continue;
    if (a.closest('ytd-playlist-header-renderer')) continue; // B4: the cover stands for the playlist
    if (!videoIdOfThumbnail(a)) continue;
    out.push(a);
  }
  return out;
}

export function videoIdOfThumbnail(a: Element): string | null {
  return extractVideoId(a.getAttribute('href') ?? '');
}
