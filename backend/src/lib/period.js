// ISO week / month period keys matching the convention used in the usage_events table.

const pad = (n) => String(n).padStart(2, '0');

const getISOWeek = (date) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return { year: d.getUTCFullYear(), week: weekNo };
};

export const periodKey = (period, date = new Date()) => {
  if (period === 'week') {
    const { year, week } = getISOWeek(date);
    return `week:${year}-W${pad(week)}`;
  }
  if (period === 'month') {
    return `month:${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
  }
  return 'all-time';
};
