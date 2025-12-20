// frontend/src/utils/youtubeUtils.js

/**
 * Converts a standard YouTube URL to an embed URL.
 * Handles watch?v= and youtu.be/ formats.
 * @param {string} url The YouTube video URL.
 * @returns {string} The YouTube embed URL or the original URL if it's not a recognized YouTube video URL.
 */
export const getYouTubeEmbedUrl = (url) => {
  if (!url) {
    return '';
  }

  // Regex for YouTube watch URLs (e.g., https://www.youtube.com/watch?v=VIDEO_ID)
  const watchRegex = /(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?v=([^&]+)/;
  // Regex for YouTube short URLs (e.g., https://youtu.be/VIDEO_ID)
  const shortRegex = /(?:https?:\/\/)?(?:www\.)?youtu\.be\/([^?]+)/;

  let match = url.match(watchRegex);
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }

  match = url.match(shortRegex);
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }

  // If it's already an embed URL or not a recognized YouTube URL, return as is.
  if (url.includes('youtube.com/embed/')) {
    return url;
  }

  return url; // Return original if no match
};
