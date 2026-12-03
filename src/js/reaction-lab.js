// Isolated browser preview; opt in to the separate SQL migration only on a test backend.
const key = 'flipflop-reaction-lab-v1';
export function createReactionLab({rpc,user,remote=false}) {
  let local = {};
  try { local = JSON.parse(localStorage.getItem(key)||'{}') || {}; } catch {}
  let server = new Map(), generation = 0;
  const actor = () => user()?.id || 'guest';
  const field = d => d===1?'flips':'flops';
  const localCount = (id,d) => Number(local[actor()]?.[id]?.[field(d)]||0);
  const online = () => remote && Boolean(user());
  function count(id,d) { return online() ? Number(server.get(id)?.[field(d)]||0) : localCount(id,d); }
  async function load() {
    const g=++generation;server.clear();
    if(!online())return;
    const rows=await rpc('reaction_lab_summary');
    if(g===generation)server=new Map(rows.map(row=>[row.item_id,row]));
  }
  async function add(id,d) {
    if(d!==1&&d!==-1)throw Error('Reação inválida.');
    const f=field(d);
    if(online()){
      const owner=actor(), g=generation;
      const row=server.get(id)||{flips:0,flops:0};
      server.set(id,{...row,[f]:Number(row[f]||0)+1});
      try { await rpc('reaction_lab_add',{post:id,choice:d}); }
      catch(err){
        if(g===generation&&owner===actor()){
          const latest=server.get(id)||{flips:0,flops:0};
          server.set(id,{...latest,[f]:Math.max(0,Number(latest[f]||0)-1)});
        }
        throw err;
      }
      return;
    }
    const who=actor(), items=local[who]||{}, previous=items[id]||{flips:0,flops:0};
    const next={...local,[who]:{...items,[id]:{...previous,[f]:Number(previous[f]||0)+1}}};
    localStorage.setItem(key,JSON.stringify(next));local=next;
  }
  return {count,add,load};
}
