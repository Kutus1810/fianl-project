const form = document.getElementById('form');
const input = document.getElementById('input');
const chat = document.getElementById('chat');

function addMessage(text, who='bot'){
  const wrap = document.createElement('div');
  wrap.className = 'msg ' + (who==='user' ? 'user' : 'bot');
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  if(who==='user') bubble.textContent = text;
  else bubble.innerHTML = text;
  wrap.appendChild(bubble);
  chat.appendChild(wrap);
  chat.scrollTop = chat.scrollHeight;
}

function formatMatch(m){
  let html = `<div class="keyword">${escapeHtml(m.keyword)}</div>`;
  if(m.commands && m.commands.length){
    html += `<div class="commands">${escapeHtml(m.commands.join('\n'))}</div>`;
  } else {
    html += `<div class="small">(no commands)</div>`;
  }
  return html;
}

function escapeHtml(s){
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/\'/g, '&#39;');
}

form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const q = input.value.trim();
  if(!q) return;
  addMessage(q, 'user');
  input.value = '';
  addMessage('Searching...', 'bot');

  try{
    const res = await fetch(`/api/query?q=${encodeURIComponent(q)}`);
    const json = await res.json();
    // remove 'Searching...' placeholder
    const last = chat.querySelectorAll('.msg.bot');
    if(last.length) last[last.length-1].remove();

    if(json.error){
      addMessage(`<div class="small">Error: ${escapeHtml(json.error)}</div>`,'bot');
      return;
    }

    if(json.matches && json.matches.length){
      json.matches.forEach(m=>{
        addMessage(formatMatch(m),'bot');
      });
    } else if(json.message){
      addMessage(`<div class="small">${escapeHtml(json.message)}</div>`,'bot');
    } else {
      addMessage('<div class="small">No matches found.</div>','bot');
    }
  }catch(err){
    const last = chat.querySelectorAll('.msg.bot');
    if(last.length) last[last.length-1].remove();
    addMessage(`<div class="small">Request failed: ${escapeHtml(err.message)}</div>`,'bot');
  }
});

// helpful: focus input
input.focus();
