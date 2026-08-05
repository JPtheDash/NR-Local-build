export const playVideoElement = async (
  video: HTMLVideoElement,
  onPlayingChange: (playing: boolean) => void,
) => {
  try {
    await video.play();
    onPlayingChange(true);
  } catch {
    onPlayingChange(false);
  }
};
