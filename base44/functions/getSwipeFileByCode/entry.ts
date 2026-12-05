import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Public: resolves a swipe file's share code to its swipes, for viewers with no login.
// The 8-character code is the only credential, so it is validated strictly.
export default async function (req) {
  try {
    const { code } = await req.json().catch(() => ({}));
    const clean = String(code || '').trim().toLowerCase();
    if (!/^[a-z0-9]{8}$/.test(clean)) {
      return Response.json({ error: 'Not found' }, { status: 404 });
    }

    const base44 = createClientFromRequest(req);
    const page = await base44.asServiceRole.entities.SwipeFile.filter(
      { code: clean },
      { limit: 1 }
    );
    const file = (page.items || [])[0];
    if (!file) return Response.json({ error: 'Not found' }, { status: 404 });

    const ids = Array.isArray(file.swipe_ids) ? file.swipe_ids : [];
    let swipes = [];
    if (ids.length) {
      const swipePage = await base44.asServiceRole.entities.Swipe.filter(
        { id: { $in: ids.slice(0, 300) } },
        { limit: 300 }
      );
      const found = swipePage.items || [];
      swipes = ids.map((id) => found.find((s) => s.id === id)).filter(Boolean);
    }

    return Response.json({
      name: file.name,
      note: file.note || '',
      swipes,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}