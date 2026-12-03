import { endpoint, parseBody, rejectDemoWrite, requireMethod } from './http.js';
import { capsuleSchema, commitmentSchema, deletionSchema, moderationSchema, pageSchema, reportSchema, scenarioSchema } from './schemas.js';
import { communityStats, createContribution, deleteContribution, listPending, listPublic, moderate, reportContribution } from './repository.js';
import { idempotencyKey, identity, rateLimit, requireModerator } from './security.js';
function page(req) {
    return pageSchema.parse({ limit: req.query.limit ?? 12, cursor: req.query.cursor });
}
export const health = (req, res) => endpoint(req, res, async () => {
    requireMethod(req, 'GET');
    return { service: 'chronos-community', status: 'ok', region: 'europe-west1' };
});
function create(kind, schema) {
    return (req, res) => endpoint(req, res, async () => {
        requireMethod(req, 'POST');
        rejectDemoWrite(req);
        const actor = await identity(req, true);
        await rateLimit(actor.key, `create:${kind}`, 5, 3600);
        const payload = parseBody(req, schema);
        return createContribution(kind, payload, actor, idempotencyKey(req));
    });
}
export const createCapsule = create('capsule', capsuleSchema);
export const createCommitment = create('commitment', commitmentSchema);
export const shareScenario = create('scenario', scenarioSchema);
export function publicList(kind, secret) {
    return (req, res) => endpoint(req, res, async () => {
        requireMethod(req, 'GET');
        const actor = await identity(req, false);
        await rateLimit(actor.key, `list:${kind}`, 120, 3600);
        const input = page(req);
        return listPublic(kind, input.limit, input.cursor, secret());
    });
}
export const stats = (req, res) => endpoint(req, res, async () => {
    requireMethod(req, 'GET');
    return communityStats();
});
export const report = (req, res) => endpoint(req, res, async () => {
    requireMethod(req, 'POST');
    rejectDemoWrite(req);
    const actor = await identity(req, true);
    await rateLimit(actor.key, 'report', 10, 3600);
    const input = parseBody(req, reportSchema);
    return reportContribution(input, actor.key);
});
export const moderation = (req, res) => endpoint(req, res, async () => {
    requireMethod(req, 'GET', 'POST');
    const moderator = await requireModerator(req);
    if (req.method === 'GET')
        return listPending(24);
    rejectDemoWrite(req);
    return moderate(parseBody(req, moderationSchema), moderator.uid);
});
export const deletion = (req, res) => endpoint(req, res, async () => {
    requireMethod(req, 'DELETE', 'POST');
    rejectDemoWrite(req);
    const moderator = await requireModerator(req);
    return deleteContribution(parseBody(req, deletionSchema), moderator.uid);
});
