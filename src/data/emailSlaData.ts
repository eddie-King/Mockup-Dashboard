const minuteMs = 60_000;
const dayMs = 24 * 60 * minuteMs;
const vietnamOffsetMs = 7 * 60 * minuteMs;
const demoResponseLimitMs = 24 * 60 * minuteMs;

export type EmailSlaPeriod = 'day' | 'week' | 'month';

export interface EmailResponse {
  customerSentAt: number;
  agentRepliedAt?: number;
  responseLimitMs: number;
}

export function startOfVietnamDay(timestamp: number) {
  return Math.floor((timestamp + vietnamOffsetMs) / dayMs) * dayMs - vietnamOffsetMs;
}

export function emailPeriodStart(period: EmailSlaPeriod, asOf: number) {
  const start = startOfVietnamDay(asOf);
  const date = new Date(start + vietnamOffsetMs);
  if (period === 'month') return start - (date.getUTCDate() - 1) * dayMs;
  if (period === 'week') return start - ((date.getUTCDay() + 6) % 7) * dayMs;
  return start;
}

export function getEmailSlaSummary(records: EmailResponse[], period: EmailSlaPeriod, asOf: number) {
  const periodStart = emailPeriodStart(period, asOf);
  let replied = 0;
  let onTime = 0;

  for (const { customerSentAt, agentRepliedAt, responseLimitMs } of records) {
    if (agentRepliedAt === undefined || agentRepliedAt < periodStart || agentRepliedAt > asOf) continue;
    const elapsed = agentRepliedAt - customerSentAt;
    if (elapsed < 0) continue;

    replied += 1;
    if (elapsed <= responseLimitMs) onTime += 1;
  }

  return { replied, onTime, rate: replied ? onTime / replied : null };
}

// Sample durations include replies sent after the 24-hour mock target.
const demoResponseHours = [
  [1, 2, 3, 4, 2, 6, 15, 21, 24, 28],
  [1, 4, 4, 6, 10, 12, 17, 22, 30, 35],
  [2, 3, 5, 8, 13, 15, 21, 26],
];

export function createDemoEmailResponses(asOf: number): EmailResponse[] {
  const todayStart = startOfVietnamDay(asOf);
  return Array.from({ length: 31 }, (_, daysAgo) => {
    const dayStart = todayStart - daysAgo * dayMs;
    const elapsedToday = daysAgo === 0 ? asOf - todayStart : dayMs;
    const samples = demoResponseHours[daysAgo % demoResponseHours.length];
    return samples.map((hours, index) => {
      const agentRepliedAt = dayStart + Math.floor(elapsedToday * (index + 1) / (samples.length + 1));
      return {
        customerSentAt: agentRepliedAt - hours * 60 * minuteMs,
        agentRepliedAt,
        responseLimitMs: demoResponseLimitMs,
      };
    });
  }).flat();
}
