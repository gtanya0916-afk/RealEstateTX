// Video storyboard rendering — no provider is wired up yet. VIDEO_RENDER_API_KEY
// is reserved for a future integration (e.g. a video-export API) that would turn
// a template storyboard into an actual MP4. Until then this is always unavailable.
export function renderStoryboard() {
  return {
    available: false,
    message: 'Video rendering happens outside this preview — connect a rendering service (e.g. a video-export API) to turn this storyboard into an exportable MP4.',
  };
}
