import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const LOCAL_FIRST_MODULES = new Set([
  'sedaya_nup_records',
  'sedaya_open_booth',
  'sedaya_content_ideas',
  'sedaya_channel_insights',
  'sedaya_market_research',
  'sedaya_siteplan_meta',
  'sedaya_leads',
  'sedaya_competitors',
  'sedaya_unit_kavling',
  'sedaya_audit_logs',
  'sedaya_report_runs',
  'sedaya_settings_profiles',
  'sedaya_settings_projects',
  'sedaya_settings_channels',
  'sedaya_quarterly_targets',
  'sedaya_sidebar_collapsed',
]);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const moduleName = searchParams.get('module');
    if (!moduleName) {
      return NextResponse.json({ success: false, error: 'Missing module' }, { status: 400 });
    }

    if (LOCAL_FIRST_MODULES.has(moduleName)) {
      return NextResponse.json({ success: true, data: [] });
    }

    const supabase = await createClient();

    if (moduleName === 'sedaya_activities') {
      const { data, error } = await supabase
        .from('daily_activities')
        .select('*, pic:profiles(*), project:projects(*)')
        .order('activity_date', { ascending: false });

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data: data || [] });
    }

    if (moduleName === 'sedaya_unit_snapshots') {
      const { data, error } = await supabase
        .from('unit_snapshots')
        .select('*')
        .order('snapshot_date', { ascending: false });

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }

      const grouped: Record<string, unknown[]> = {};
      (data || []).forEach((row) => {
        if (!grouped[row.project_id]) grouped[row.project_id] = [];
        grouped[row.project_id].push(row);
      });

      return NextResponse.json({ success: true, data: grouped });
    }

    if (moduleName === 'sedaya_kos_snapshots') {
      const { data, error } = await supabase
        .from('kos_snapshots')
        .select('*')
        .order('snapshot_date', { ascending: false });

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }

      const grouped: Record<string, unknown[]> = {};
      (data || []).forEach((row) => {
        if (!grouped[row.project_id]) grouped[row.project_id] = [];
        grouped[row.project_id].push(row);
      });

      return NextResponse.json({ success: true, data: grouped });
    }

    if (moduleName === 'sedaya_content_items') {
      const { data, error } = await supabase
        .from('content_items')
        .select('*, pic:profiles(*), project:projects(*)')
        .order('publish_date', { ascending: false });

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data: data || [] });
    }

    if (moduleName === 'sedaya_offline_events') {
      const { data, error } = await supabase
        .from('events')
        .select('*, pic:profiles(*), project:projects(*)')
        .order('start_date', { ascending: false });

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data: data || [] });
    }

    if (moduleName === 'sedaya_sosialisasi') {
      const { data, error } = await supabase
        .from('sosialisasi_assists')
        .select('*, pic:profiles(*), project:projects(*)')
        .order('activity_date', { ascending: false });

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data: data || [] });
    }

    if (moduleName === 'sedaya_marketing_props') {
      const { data, error } = await supabase
        .from('marketing_props')
        .select('*, pic:profiles(*), project:projects(*)')
        .order('created_at', { ascending: false });

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data: data || [] });
    }

    return NextResponse.json({ success: false, error: 'Unknown module' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { module: moduleName, item, items } = body;

    if (!moduleName) {
      return NextResponse.json({ success: false, error: 'Missing module' }, { status: 400 });
    }

    if (LOCAL_FIRST_MODULES.has(moduleName)) {
      return NextResponse.json({ success: true, message: 'Stored locally' });
    }

    const supabase = await createClient();

    if (moduleName === 'sedaya_activities') {
      const target = item || (Array.isArray(items) ? items : null);
      if (!target) return NextResponse.json({ success: false, error: 'Missing item' }, { status: 400 });

      const sanitizeActivity = (a: Record<string, unknown>) => {
        const copy = { ...a };
        delete copy.pic;
        delete copy.project;
        delete copy.channel;
        return copy;
      };

      const payload = Array.isArray(target) ? target.map(sanitizeActivity) : sanitizeActivity(target);

      const { data, error } = await supabase
        .from('daily_activities')
        .upsert(payload, { onConflict: 'id' })
        .select();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data });
    }

    if (moduleName === 'sedaya_unit_snapshots') {
      const target = item || items;
      if (!target) return NextResponse.json({ success: false, error: 'Missing item' }, { status: 400 });

      let rows: unknown[] = [];
      if (Array.isArray(target)) {
        rows = target;
      } else if (typeof target === 'object') {
        if ('project_id' in target) {
          rows = [target];
        } else {
          Object.values(target).forEach((val) => {
            if (Array.isArray(val)) rows.push(...val);
          });
        }
      }

      if (rows.length === 0) return NextResponse.json({ success: true, message: 'No rows to upsert' });

      const { data, error } = await supabase
        .from('unit_snapshots')
        .upsert(rows, { onConflict: 'id' })
        .select();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data });
    }

    if (moduleName === 'sedaya_kos_snapshots') {
      const target = item || items;
      if (!target) return NextResponse.json({ success: false, error: 'Missing item' }, { status: 400 });

      let rows: unknown[] = [];
      if (Array.isArray(target)) {
        rows = target;
      } else if (typeof target === 'object') {
        if ('project_id' in target) {
          rows = [target];
        } else {
          Object.values(target).forEach((val) => {
            if (Array.isArray(val)) rows.push(...val);
          });
        }
      }

      if (rows.length === 0) return NextResponse.json({ success: true, message: 'No rows to upsert' });

      const { data, error } = await supabase
        .from('kos_snapshots')
        .upsert(rows, { onConflict: 'id' })
        .select();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data });
    }

    if (moduleName === 'sedaya_content_items') {
      const target = item || (Array.isArray(items) ? items : null);
      if (!target) return NextResponse.json({ success: false, error: 'Missing item' }, { status: 400 });

      const sanitizeContent = (c: Record<string, unknown>) => {
        const copy = { ...c };
        delete copy.pic;
        delete copy.project;
        delete copy.channel;
        return copy;
      };

      const payload = Array.isArray(target) ? target.map(sanitizeContent) : sanitizeContent(target);

      const { data, error } = await supabase
        .from('content_items')
        .upsert(payload, { onConflict: 'id' })
        .select();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data });
    }

    if (moduleName === 'sedaya_offline_events') {
      const target = item || (Array.isArray(items) ? items : null);
      if (!target) return NextResponse.json({ success: false, error: 'Missing item' }, { status: 400 });

      const sanitizeEvent = (e: Record<string, unknown>) => {
        const copy = { ...e };
        delete copy.pic;
        delete copy.project;
        return copy;
      };

      const payload = Array.isArray(target) ? target.map(sanitizeEvent) : sanitizeEvent(target);

      const { data, error } = await supabase
        .from('events')
        .upsert(payload, { onConflict: 'id' })
        .select();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data });
    }

    if (moduleName === 'sedaya_sosialisasi') {
      const target = item || (Array.isArray(items) ? items : null);
      if (!target) return NextResponse.json({ success: false, error: 'Missing item' }, { status: 400 });

      const sanitizeSos = (s: Record<string, unknown>) => {
        const copy = { ...s };
        delete copy.pic;
        delete copy.project;
        return copy;
      };

      const payload = Array.isArray(target) ? target.map(sanitizeSos) : sanitizeSos(target);

      const { data, error } = await supabase
        .from('sosialisasi_assists')
        .upsert(payload, { onConflict: 'id' })
        .select();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data });
    }

    if (moduleName === 'sedaya_marketing_props') {
      const target = item || (Array.isArray(items) ? items : null);
      if (!target) return NextResponse.json({ success: false, error: 'Missing item' }, { status: 400 });

      const sanitizeProp = (p: Record<string, unknown>) => {
        const copy = { ...p };
        delete copy.pic;
        delete copy.project;
        return copy;
      };

      const payload = Array.isArray(target) ? target.map(sanitizeProp) : sanitizeProp(target);

      const { data, error } = await supabase
        .from('marketing_props')
        .upsert(payload, { onConflict: 'id' })
        .select();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, data });
    }

    return NextResponse.json({ success: true, message: 'Received' });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const moduleName = searchParams.get('module');
    const id = searchParams.get('id');

    if (!moduleName || !id) {
      return NextResponse.json(
        { success: false, error: 'Parameter module and id are required' },
        { status: 400 }
      );
    }

    if (LOCAL_FIRST_MODULES.has(moduleName)) {
      return NextResponse.json({ success: true, message: `Deleted ${id} locally` });
    }

    const supabase = await createClient();

    const moduleTableMap: Record<string, string> = {
      sedaya_activities: 'daily_activities',
      sedaya_content_items: 'content_items',
      sedaya_offline_events: 'events',
      sedaya_sosialisasi: 'sosialisasi_assists',
      sedaya_marketing_props: 'marketing_props',
    };

    const targetTable = moduleTableMap[moduleName];
    if (!targetTable) {
      return NextResponse.json({ success: false, error: 'Unknown module' }, { status: 400 });
    }

    const { error } = await supabase.from(targetTable).delete().eq('id', id);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: `Deleted ${id} from ${targetTable}` });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
