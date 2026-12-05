import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const rows = (res) => (Array.isArray(res) ? res : res?.items || []);

// Public: resolves a plan's share code to the plan and its angles, blocks and examples.
// The 8-character code is the only credential, so it is validated strictly.
export default async function (req) {
  try {
    const { code } = await req.json().catch(() => ({}));
    const clean = String(code || '').trim().toLowerCase();
    if (!/^[a-z0-9]{8}$/.test(clean)) {
      return Response.json({ error: 'Not found' }, { status: 404 });
    }

    const base44 = createClientFromRequest(req);
    const planRows = rows(
      await base44.asServiceRole.entities.Plan.filter({ share_code: clean }, { limit: 1 })
    );
    const plan = planRows[0];
    if (!plan) return Response.json({ error: 'Not found' }, { status: 404 });

    const angles = rows(
      await base44.asServiceRole.entities.Angle.filter({ plan_id: plan.id }, 'order')
    ).slice(0, 100);

    const angleIds = angles.map((a) => a.id);
    let blocks = [];
    if (angleIds.length) {
      blocks = rows(
        await base44.asServiceRole.entities.Block.filter({ angle_id: { $in: angleIds } }, 'order')
      ).slice(0, 300);
    }

    const blockIds = blocks.map((b) => b.id);
    let examples = [];
    if (blockIds.length) {
      examples = rows(
        await base44.asServiceRole.entities.Example.filter({ block_id: { $in: blockIds } }, 'order')
      ).slice(0, 600);
    }

    const clientRows = rows(
      await base44.asServiceRole.entities.Client.filter({ slug: plan.client_slug }, { limit: 1 })
    );
    const client = clientRows[0];

    return Response.json({
      plan: {
        month: plan.month || '',
        year: plan.year || '',
        headline: plan.headline || '',
        strategy_note: plan.strategy_note || '',
        strategy_status: plan.strategy_status || 'Proposed',
      },
      client: { name: client?.name || '', logo: client?.logo || '' },
      angles,
      blocks,
      examples,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}