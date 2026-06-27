import { DailyFocusScore } from '@/entities/daily-score/types';
import { PomodoroSession } from '@/entities/session/types';
import { UserSettings } from '@/entities/settings/types';
import { ForecastValues } from '@/entities/forecast/types';
import { startOfMonth, endOfMonth, formatDate } from '@/shared/lib/dates';
import { weightedAverage, round } from '@/shared/lib/math';

export function computeMonthlyForecast(
  history: DailyFocusScore[],
  recentSessions: PomodoroSession[],
  settings: UserSettings,
): ForecastValues | null {
  if (history.length < 2) {
    return null;
  }

  const today = new Date();
  const firstOfMonth = startOfMonth(today);
  const lastOfMonth = endOfMonth(today);

  const firstOfMonthStr = formatDate(firstOfMonth);

  const thisMonthScores = history.filter((entry) => entry.date >= firstOfMonthStr);

  const daysInMonth = lastOfMonth.getDate();
  const daysCompleted = thisMonthScores.length;
  const daysRemaining = daysInMonth - today.getDate();

  const last30 = history.slice(-30);

  const scoreWeights = last30.map((_, i) => i + 1);
  const avgDailyScore = weightedAverage(
    last30.map((entry) => entry.score),
    scoreWeights,
  );

  const todayStr = formatDate(today);
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 30);
  const thirtyDaysAgoStr = formatDate(thirtyDaysAgo);

  const last30Sessions = recentSessions.filter((session) => {
    const sessionDate = typeof session.date === 'string' ? session.date : formatDate(new Date(session.date));
    return sessionDate >= thirtyDaysAgoStr && sessionDate <= todayStr;
  });

  const sessionsByDay = new Map<string, PomodoroSession[]>();
  for (const session of last30Sessions) {
    const sessionDate = typeof session.date === 'string' ? session.date : formatDate(new Date(session.date));
    if (!sessionsByDay.has(sessionDate)) {
      sessionsByDay.set(sessionDate, []);
    }
    sessionsByDay.get(sessionDate)!.push(session);
  }

  const dayKeys = Array.from(sessionsByDay.keys()).sort();
  const dailyCycles = dayKeys.map((day) =>
    sessionsByDay.get(day)!.filter((s) => s.sessionType === 'work').length,
  );
  const dailyHours = dayKeys.map((day) =>
    sessionsByDay.get(day)!.reduce((sum, s) => sum + s.actualDuration, 0) / 3600,
  );

  const sessionDayWeights = dayKeys.map((_, i) => i + 1);

  const avgDailyCycles =
    dailyCycles.length > 0
      ? weightedAverage(dailyCycles, sessionDayWeights)
      : 0;

  const avgDailyHours =
    dailyHours.length > 0
      ? weightedAverage(dailyHours, sessionDayWeights)
      : 0;

  const thisMonthAvgScore =
    thisMonthScores.length > 0
      ? thisMonthScores.reduce((sum, entry) => sum + entry.score, 0) / thisMonthScores.length
      : avgDailyScore;

  const completedWeight = daysCompleted / daysInMonth;
  const remainingWeight = 1 - completedWeight;
  const forecastedScore = thisMonthAvgScore * completedWeight + avgDailyScore * remainingWeight;

  const thisMonthSessions = recentSessions.filter((session) => {
    const sessionDate = typeof session.date === 'string' ? session.date : formatDate(new Date(session.date));
    return sessionDate >= firstOfMonthStr && sessionDate <= todayStr;
  });

  const thisMonthCycles = thisMonthSessions.filter((s) => s.sessionType === 'work').length;
  const thisMonthHours = thisMonthSessions.reduce((sum, s) => sum + s.actualDuration, 0) / 3600;

  const forecastedCycles = thisMonthCycles + avgDailyCycles * daysRemaining;
  const forecastedHours = thisMonthHours + avgDailyHours * daysRemaining;

  const productiveDaysCompleted = thisMonthScores.filter((entry) => entry.score >= 51).length;
  const productiveDays =
    productiveDaysCompleted + round(daysRemaining * (avgDailyScore >= 51 ? 0.8 : 0.3), 0);

  return {
    totalHours: round(forecastedHours, 1),
    totalCycles: Math.round(forecastedCycles),
    avgFocusScore: Math.round(forecastedScore),
    productiveDays,
  };
}
