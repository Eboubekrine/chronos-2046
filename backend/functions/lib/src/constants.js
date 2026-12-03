export const REGION = 'europe-west1';
export const COLLECTIONS = {
    capsule: 'chronos_capsules',
    commitment: 'chronos_commitments',
    scenario: 'chronos_future_scenarios',
    statistics: 'chronos_statistics',
    reports: 'chronos_reports',
    moderators: 'chronos_moderators',
    moderationLogs: 'chronos_moderation_logs',
    rateLimits: 'chronos_rate_limits',
};
export const FUNCTION_OPTIONS = {
    region: REGION,
    minInstances: 0,
    maxInstances: 3,
    memory: '256MiB',
    timeoutSeconds: 30,
    concurrency: 40,
    cpu: 1,
};
export const MAX_BODY_BYTES = 8 * 1024;
export const PAGE_MAX = 24;
