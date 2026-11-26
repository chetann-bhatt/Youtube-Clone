export const formatViews = (views: number): string => {
  if (views >= 1_000_000_000) {
    return (views / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + 'B views';
  }
  if (views >= 1_000_000) {
    return (views / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M views';
  }
  if (views >= 1_000) {
    return (views / 1_000).toFixed(1).replace(/\.0$/, '') + 'K views';
  }
  return `${views} views`;
};

export const formatLikes = (likes: number): string => {
  if (likes >= 1_000_000) {
    return (likes / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (likes >= 1_000) {
    return (likes / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return `${likes}`;
};
