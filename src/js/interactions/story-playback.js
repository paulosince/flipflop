// Owns only per-carousel playback state. No dependence on the 3D renderer.
export function createStoryPlayback({turn,reduced=()=>false}){
  const states=new WeakMap();
  function get(deck,index,card){
    let state=states.get(deck);
    if(!state){
      state={paused:reduced(),finished:false,index:null,card:null,elapsed:0,duration:6500};
      states.set(deck,state);
    }
    if(state.index!==index||state.card!==card){
      const text=card.querySelector('.slide-subtitle')?.textContent?.trim()||'';
      state.index=index;state.card=card;state.elapsed=0;state.finished=false;
      state.duration=Math.max(6500,2100+(text?text.split(/\s+/).length:0)*330);
    }
    return state;
  }
  function control(deck,state){
    const button=deck.querySelector('[data-story-pause]');
    if(!button)return;
    const playing=!state.paused&&!state.finished;
    const text=playing?'Ⅱ':'▶';
    const label=playing?'Pausar avanço automático':state.finished?'Reproduzir novamente':'Retomar avanço automático';
    if(button.textContent!==text)button.textContent=text;
    button.setAttribute('aria-label',label);
    button.setAttribute('aria-pressed',String(playing));
  }
  function paint(deck,index,state){
    deck.querySelector('[data-page="'+index+'"] i')?.style.setProperty('--fill',state.elapsed/state.duration);
  }
  function tick(deck,index,card,count,delta){
    const state=get(deck,index,card);
    control(deck,state);
    if(state.paused||state.finished)return;
    state.elapsed=Math.min(state.duration,state.elapsed+Math.max(0,delta));
    paint(deck,index,state);
    if(state.elapsed<state.duration)return;
    if(index+1<count)turn(deck,index+1);
    else{state.finished=true;control(deck,state);}
  }
  function toggle(deck,index,card,count){
    const state=get(deck,index,card);
    if(state.finished){
      state.finished=false;state.paused=false;state.elapsed=0;
      paint(deck,index,state);
      if(index===count-1&&index>0)turn(deck,0);
    }else state.paused=!state.paused;
    control(deck,state);
  }
  return {tick,toggle};
}
