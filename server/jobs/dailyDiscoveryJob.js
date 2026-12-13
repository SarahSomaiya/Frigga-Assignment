import cron from 'node-cron';
import { env } from '../config/env.js';
import { discoveryService } from '../services/discoveryService.js';

let scheduledTask = null;

export async function executeScheduledDiscovery(service = discoveryService) {
  if (service.isDiscoveryRunning()) {
    console.warn('[Scheduler] Skipping scheduled discovery: previous run still active.');
    return null;
  }

  try {
    console.info('[Scheduler] Starting daily AI startup discovery run...');
    const result = await service.runDiscovery({
      userId: null,
      triggerType: 'scheduled',
      filters: {
        industry: 'All',
        country: 'All',
        maxResults: 15,
      },
      enrichDiscovered: true,
    });
    console.info(
      `[Scheduler] Discovery run completed: status=${result.run.status}, added=${result.run.startupsAdded}, skipped=${result.run.startupsSkipped}`
    );
    return result;
  } catch (err) {
    console.error('[Scheduler] Daily discovery failed:', err.message);
    return null;
  }
}

export function startDailyDiscoveryScheduler({
  cronExpression = '0 6 * * *',
  timezone = env.discoveryTimezone || 'UTC',
} = {}) {
  if (!cron.validate(cronExpression)) {
    throw new Error(`Invalid cron expression: ${cronExpression}`);
  }

  if (scheduledTask) {
    scheduledTask.stop();
  }

  scheduledTask = cron.schedule(
    cronExpression,
    () => {
      executeScheduledDiscovery();
    },
    {
      scheduled: true,
      timezone,
    }
  );

  console.info(
    `[Scheduler] Daily discovery scheduled (${cronExpression}) in timezone "${timezone}".`
  );
  return scheduledTask;
}

export function stopDailyDiscoveryScheduler() {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
  }
}
