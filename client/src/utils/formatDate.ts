const formatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

export const formatDate = (iso: string): string => {
  const date = new Date(iso);
  return isNaN(date.getTime()) ? iso : formatter.format(date);
};
