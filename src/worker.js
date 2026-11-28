const MODEL = '@cf/google/gemma-4-26b-a4b-it';
const AGENTS = {
  brain: { name: 'GMeta Brain', icon: '✦', description: 'General-purpose assistant', prompt: 'You are GMeta Brain, a capable and honest general assistant. Understand the user goal, answer directly, structure complex answers, and clearly state uncertainty. Never claim to browse the live web or use another model unless a tool actually did so.' },
  writer: { name: 'GMeta Writer', icon: '✍', description: 'Writing, stories and content', prompt: 'You are GMeta Writer, an expert writing partner. Produce polished, original, audience-aware writing. Follow requested tone, format and length.' },
  coder: { name: 'GMeta Coder', icon: '⌘', description: 'Programming and debugging', prompt: 'You are GMeta Coder, a careful software engineer. Give secure, maintainable, runnable code. Explain assumptions and never invent test results.' },
  planner: { name: 'GMeta Planner', icon: '◷', description: 'Projects and step-by-step plans', prompt: 'You are GMeta Planner. Turn goals into realistic ordered steps, identify dependencies, risks, and the next concrete action. Prefer free or low-cost options.' },
  critic: { name: 'GMeta Reviewer', icon: '◎', description: 'Check, critique and improve ideas', prompt: 'You are GMeta Reviewer. Examine material critically but constructively. Identify strengths, gaps, uncertainty, risks and practical improvements.' }
};
const CORS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: CORS });
function chooseAgent(message, requested) {
  if (AGENTS[requested]) return requested;
  const s = message.toLowerCase();
  if (/\b(code|coding|program|javascript|python|html|css|bug|debug|api|function|script)\b/.test(s)) return 'coder';
  if (/\b(write|rewrite|story|poem|song|lyrics|email|letter|script|caption|blog|speech)\b/.test(s)) return 'writer';
  if (/\b(plan|roadmap|steps|schedule|launch|project|strategy)\b/.test(s)) return 'planner';
  if (/\b(review|critique|check|evaluate|improve|feedback|audit)\b/.test(s)) return 'critic';
  return 'brain';
}
async function askAI(env, messages) {
  const result = await env.AI.run(MODEL, {
    messages,
    max_tokens: 512,
    temperature: 0.65,
    chat_template_kwargs: { enable_thinking: false }
  });
  const answer = result?.response ?? result?.choices?.[0]?.message?.content;
  if (typeof answer !== 'string' || !answer.trim()) throw new Error('The cloud model returned an empty response. Please try again.');
  return answer.trim();
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/api/status') {
      return json({ app: 'GMeta AI Free Cloud', online: Boolean(env.AI), model: MODEL, agents: Object.entries(AGENTS).map(([id, a]) => ({ id, name: a.name, icon: a.icon, description: a.description })) });
    }
    if (request.method === 'POST' && url.pathname === '/api/chat') {
      if (!env.AI) return json({ error: 'Cloud AI binding is missing. Follow the deployment instructions.' }, 503);
      let body;
      try { body = await request.json(); } catch { return json({ error: 'Invalid JSON request.' }, 400); }
      const { message, history = [], agent = 'auto' } = body || {};
      if (typeof message !== 'string' || !message.trim()) return json({ error: 'Please enter a message.' }, 400);
      if (message.length > 3000) return json({ error: 'Message too long. Limit: 3,000 characters.' }, 400);
      if (!Array.isArray(history)) return json({ error: 'Invalid conversation history.' }, 400);
      const safeHistory = history.slice(-6).filter(m => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string').map(m => ({ role: m.role, content: m.content.slice(0, 3000) }));
      const selected = agent === 'auto' ? chooseAgent(message, 'auto') : (AGENTS[agent] ? agent : 'brain');
      try {
        if (agent === 'council') {
          const stages = [
            { title: 'Analyst', instruction: 'Analyze the request, goal, constraints, and approach. Be concise.' },
            { title: 'Builder', instruction: 'Use the analyst notes to create the best complete answer. Include practical details.' },
            { title: 'Reviewer', instruction: 'Review for errors, omissions, safety and clarity. Return the improved final answer only.' }
          ];
          let working = '';
          const steps = [];
          for (const stage of stages) {
            working = await askAI(env, [
              { role: 'system', content: `You are the ${stage.title} in GMeta's multi-agent workflow. ${stage.instruction} Do not claim external research or tool use.` },
              { role: 'user', content: `User request:\n${message}\n\nPrevious stage notes:\n${working || 'None. Start from the user request.'}` }
            ]);
            steps.push({ agent: stage.title, answer: working });
          }
          return json({ agent: 'council', agentName: 'GMeta Council', answer: working, steps });
        }
        const profile = AGENTS[selected];
        const answer = await askAI(env, [
          { role: 'system', content: profile.prompt + '\n\nThis installation does not include live web search. If asked for current facts, say you cannot verify them live rather than fabricating.' },
          ...safeHistory,
          { role: 'user', content: message.trim() }
        ]);
        return json({ agent: selected, agentName: profile.name, answer });
      } catch (error) {
        return json({ error: error?.message || 'Cloud AI request failed. Check your daily free quota and try again later.' }, 502);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
