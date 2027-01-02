(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.RosterFocus=api})(globalThis,function(){
  // A map selection is a navigation event, not an initiative or combat update.
  function changed(previous,next){return previous.size!==next.size||[...next].some(id=>!previous.has(id))}
  function target(previous,next){
    if(!next.size||!changed(previous,next))return null;
    return [...next].find(id=>!previous.has(id))??(next.size===1?[...next][0]:null);
  }
  function reveal(roster,id,reduced=false){
    const row=[...roster.querySelectorAll("[data-row]")].find(el=>el.dataset.row===id);
    if(!row||!roster.clientHeight)return false;
    const viewport=roster.getBoundingClientRect(),card=row.getBoundingClientRect(),height=roster.clientHeight,pad=10;
    const top=viewport.top+roster.clientTop+pad,bottom=top+height-pad*2;
    // Keep the current scroll position when the complete card is already readable.
    if(card.top>=top&&card.bottom<=bottom)return true;
    const offset=card.height>height-2*pad?card.top-top:(card.top+card.bottom-top-bottom)/2;
    const destination=Math.max(0,Math.min(roster.scrollHeight-height,roster.scrollTop+offset));
    roster.scrollTo({top:destination,behavior:reduced?"instant":"smooth"});
    return true;
  }
  return {changed,target,reveal};
});
