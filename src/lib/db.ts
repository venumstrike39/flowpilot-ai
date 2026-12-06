import { supabase } from './supabase';
import { generateAIContent } from './ai';
import { Workflow, WorkflowStep, Conversation, ChatMessage } from '../types';

async function getCurrentUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id || null;
}

export async function incrementUsage(field: 'ai_requests' | 'workflow_executions' | 'content_generations') {
  try {
    await supabase.rpc('increment_usage', { usage_field: field });
  } catch {}
}

export async function logActivity(
  title: string,
  subtitle: string,
  status: 'ok' | 'failed' | 'draft' = 'ok',
  icon: string = 'git-branch-outline'
) {
  const userId = await getCurrentUserId();
  if (!userId) return;
  await supabase.from('activities').insert({
    user_id: userId,
    title,
    subtitle,
    status,
    icon,
    read: false,
  });
}

export async function fetchActivities(limit = 20) {
  const userId = await getCurrentUserId();
  if (!userId) return [];
  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data;
}

export async function fetchUsage() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return {
      ai_requests: 0,
      max_ai_requests: 100,
      workflow_executions: 0,
      max_workflow_executions: 50,
      content_generations: 0,
      max_content_generations: 100,
    };
  }
  const { data } = await supabase
    .from('user_usage')
    .select('*')
    .eq('user_id', userId)
    .single();
  return (
    data || {
      ai_requests: 0,
      max_ai_requests: 100,
      workflow_executions: 0,
      max_workflow_executions: 50,
      content_generations: 0,
      max_content_generations: 100,
    }
  );
}

export async function fetchDashboardStats() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return {
      totalWorkflows: 0,
      contentCreated: 0,
      tasksCompleted: 0,
      successRate: '100%',
      activities: [],
    };
  }

  const [wfRes, contentRes, runsRes, actRes] = await Promise.all([
    supabase.from('workflows').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('generated_contents').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('workflow_runs').select('status').eq('user_id', userId),
    supabase.from('activities').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(5),
  ]);

  const runs = runsRes.data || [];
  const totalRuns = runs.length;
  const okRuns = runs.filter(r => r.status === 'ok').length;
  const successRate = totalRuns > 0 ? `${Math.round((okRuns / totalRuns) * 100)}%` : '100%';

  return {
    totalWorkflows: wfRes.count || 0,
    contentCreated: contentRes.count || 0,
    tasksCompleted: okRuns,
    successRate,
    activities: actRes.data || [],
  };
}

// ─── WORKFLOWS ────────────────────────────────────────────────────────────────

export async function fetchWorkflows(): Promise<Workflow[]> {
  const userId = await getCurrentUserId();
  if (!userId) return [];

  const { data, error } = await supabase
    .from('workflows')
    .select('*, workflow_steps(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];

  return data.map((w: any) => ({
    id: w.id,
    name: w.name,
    description: w.description || '',
    status: w.status,
    lastRun: w.last_run || 'Never run',
    steps: (w.workflow_steps || [])
      .sort((a: any, b: any) => a.step_order - b.step_order)
      .map((s: any) => ({
        type: s.step_type,
        label: s.label,
        description: s.description || '',
      })),
  }));
}

export async function fetchWorkflowById(id: string): Promise<Workflow | null> {
  const userId = await getCurrentUserId();
  if (!userId) return null;

  const { data, error } = await supabase
    .from('workflows')
    .select('*, workflow_steps(*)')
    .eq('id', id)
    .eq('user_id', userId)
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    name: data.name,
    description: data.description || '',
    status: data.status,
    lastRun: data.last_run || 'Never run',
    steps: (data.workflow_steps || [])
      .sort((a: any, b: any) => a.step_order - b.step_order)
      .map((s: any) => ({
        type: s.step_type,
        label: s.label,
        description: s.description || '',
      })),
  };
}

export async function createWorkflow(
  name: string,
  description: string,
  triggerType: string,
  steps: { type: 'gen' | 'save' | 'act'; label: string; description: string }[]
) {
  const userId = await getCurrentUserId();
  if (!userId) throw new Error('Please sign in to create a workflow.');

  const { data: wf, error } = await supabase
    .from('workflows')
    .insert({
      user_id: userId,
      name,
      description,
      trigger_type: triggerType,
      status: 'draft',
      last_run: 'Never run',
    })
    .select()
    .single();

  if (error || !wf) throw error || new Error('Failed to create workflow');

  if (steps.length > 0) {
    const stepRows = steps.map((s, idx) => ({
      workflow_id: wf.id,
      step_order: idx,
      step_type: s.type,
      label: s.label,
      description: s.description,
    }));
    await supabase.from('workflow_steps').insert(stepRows);
  }

  await logActivity('Workflow created', name, 'draft', 'git-branch-outline');
  return wf;
}

export async function updateWorkflowStatus(id: string, status: 'active' | 'paused' | 'draft' | 'failed') {
  const userId = await getCurrentUserId();
  if (!userId) return;
  await supabase
    .from('workflows')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', userId);
}

export async function deleteWorkflow(id: string) {
  const userId = await getCurrentUserId();
  if (!userId) return;
  await supabase.from('workflows').delete().eq('id', id).eq('user_id', userId);
}

export async function runWorkflowWithAI(workflow: Workflow) {
  const userId = await getCurrentUserId();
  if (!userId) throw new Error('Not authenticated');

  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const runCode = `run_${Math.random().toString(16).slice(2, 6)}`;
  const stepLogs: string[] = [];

  try {
    const generatedText = await generateAIContent({
      feature: 'Social Media Caption',
      topic: workflow.name,
      platform: 'General',
      tone: 'Friendly',
      language: 'English',
      length: 'Short',
    });

    stepLogs.push('Generate AI content: succeeded');

    const hasSave = workflow.steps.some(s => s.type === 'save');
    if (hasSave || workflow.steps.length === 0) {
      await supabase.from('generated_contents').insert({
        user_id: userId,
        feature_type: 'Workflow Output',
        topic: workflow.name,
        content: generatedText,
      });
      stepLogs.push('Save generated content: succeeded');
    }

    await supabase.from('workflow_runs').insert({
      workflow_id: workflow.id,
      user_id: userId,
      run_code: runCode,
      status: 'ok',
      started_at: `Today ${nowStr}`,
      finished_at: `Today ${nowStr}`,
      step_logs: stepLogs,
    });

    await supabase
      .from('workflows')
      .update({ status: 'active', last_run: 'Just now', updated_at: new Date().toISOString() })
      .eq('id', workflow.id)
      .eq('user_id', userId);

    await incrementUsage('workflow_executions');
    await logActivity(`${workflow.name} ran`, 'Succeeded · Just now', 'ok', 'git-branch-outline');

    return { ok: true, output: generatedText };
  } catch (err: any) {
    stepLogs.push('Generate AI content: failed');
    await supabase.from('workflow_runs').insert({
      workflow_id: workflow.id,
      user_id: userId,
      run_code: runCode,
      status: 'failed',
      started_at: `Today ${nowStr}`,
      finished_at: `Today ${nowStr}`,
      step_logs: stepLogs,
      error_message: err?.message || 'Execution error',
    });
    await updateWorkflowStatus(workflow.id, 'failed');
    await logActivity(`${workflow.name} failed`, err?.message || 'Execution failed', 'failed', 'git-branch-outline');
    throw err;
  }
}

export async function fetchWorkflowRuns(workflowId: string) {
  const userId = await getCurrentUserId();
  if (!userId) return [];
  const { data } = await supabase
    .from('workflow_runs')
    .select('*')
    .eq('workflow_id', workflowId)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return data || [];
}

// ─── CONTENT STUDIO ───────────────────────────────────────────────────────────

export async function saveGeneratedContent(params: {
  featureType: string;
  topic: string;
  platform: string;
  tone: string;
  language: string;
  length: string;
  keywords: string;
  content: string;
}) {
  const userId = await getCurrentUserId();
  if (!userId) throw new Error('Not authenticated');

  const { error } = await supabase.from('generated_contents').insert({
    user_id: userId,
    feature_type: params.featureType,
    topic: params.topic,
    platform: params.platform,
    tone: params.tone,
    language: params.language,
    length: params.length,
    keywords: params.keywords,
    content: params.content,
  });

  if (error) throw error;

  await incrementUsage('content_generations');
  await logActivity(`${params.featureType} saved`, params.topic, 'ok', 'sparkles-outline');
}

// ─── AI CHAT CONVERSATIONS ────────────────────────────────────────────────────

export async function fetchConversations(): Promise<Conversation[]> {
  const userId = await getCurrentUserId();
  if (!userId) return [];
  const { data } = await supabase
    .from('conversations')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  if (!data) return [];
  return data.map((c: any) => ({
    id: c.id,
    title: c.title,
    preview: c.preview || 'Conversation',
    updatedAt: c.updated_at,
  }));
}

export async function createConversation(title: string, preview: string = 'New conversation'): Promise<string | null> {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  const { data } = await supabase
    .from('conversations')
    .insert({ user_id: userId, title: title.slice(0, 180), preview: preview.slice(0, 280) })
    .select('id')
    .single();
  return data?.id || null;
}

export async function deleteConversation(id: string) {
  const userId = await getCurrentUserId();
  if (!userId) return;
  await supabase.from('conversations').delete().eq('id', id).eq('user_id', userId);
}

export async function fetchMessages(conversationId: string): Promise<ChatMessage[]> {
  const userId = await getCurrentUserId();
  if (!userId) return [];
  const { data } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (!data) return [];
  return data.map((m: any) => ({
    id: m.id,
    role: m.role,
    text: m.content,
    createdAt: m.created_at,
  }));
}

export async function saveMessage(conversationId: string, role: 'user' | 'assistant', content: string) {
  const userId = await getCurrentUserId();
  if (!userId) return;
  await supabase.from('messages').insert({
    conversation_id: conversationId,
    user_id: userId,
    role,
    content,
  });
  await supabase
    .from('conversations')
    .update({ preview: content.slice(0, 120), updated_at: new Date().toISOString() })
    .eq('id', conversationId)
    .eq('user_id', userId);
  if (role === 'user') {
    await incrementUsage('ai_requests');
  }
}
