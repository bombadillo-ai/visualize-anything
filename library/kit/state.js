// Saved marks for page styles that remember the reader (styles.json "saves": true): a ♥ on a catalogue card, a status on a
// tracker item, "This is the one" on an option, "I knew it" on a flashcard, the reader's answers in a path finder.
// Marks live in localStorage on this device only; if storage is blocked the page still works and says the marks won't keep.
//
// In a shell:   import { stateJs, stateCss } from '../kit/state.js';
//   put stateCss in <style>, stateJs in a <script> BEFORE the shell's own script, then:
//     var S = VAState('va-<style>:' + pieceId);   // one store per piece
//     S.get('k')            → the saved value (or undefined)
//     S.set('k', v)         → saves (v = null/undefined deletes); fires S.on listeners
//     S.all()               → a copy of every saved mark { k: v }
//     S.reset()             → clears them all (the shell must offer a [data-reset] button that calls it, and redraw)
//     S.on(fn)              → fn(all) after every change
//     S.ok                  → false when marks can't be kept; show S.note() somewhere visible
//     VAState.copy(text, btn) → copies text (a "Copy my picks" summary) and flashes "Copied" on the button
//
// Contract the checker tests (check-piece.mjs, for every style with saves: true):
//   - each markable control has [data-mark] and reports its state in aria-pressed or aria-checked ("true" when marked);
//   - clicking the first [data-mark] marks it, the mark survives a reload, and clicking [data-reset] clears it.
export const stateCss = `
.vs-note{font:500 13px system-ui,sans-serif;color:#8A3B12;margin:6px 0}
.vs-copied{outline:3px solid #2E9E6A!important}
`;

export const stateJs = `(function(){
function VAState(key){
  var data={},ok=true,fns=[];
  try{data=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch(e){ok=false;data={}}
  function save(){try{localStorage.setItem(key,JSON.stringify(data));if(localStorage.getItem(key)===null)ok=false}catch(e){ok=false}
    api.ok=ok;var c=all();fns.forEach(function(f){f(c)})}
  function all(){return JSON.parse(JSON.stringify(data))}
  var api={ok:ok,
    get:function(k){return data[k]},
    set:function(k,v){if(v==null)delete data[k];else data[k]=v;save()},
    all:all,
    reset:function(){data={};try{localStorage.removeItem(key)}catch(e){};var c=all();fns.forEach(function(f){f(c)})},
    on:function(f){fns.push(f)},
    note:function(){return ok?'':'Your marks can’t be kept in this browser; they last until you close the page.'}};
  return api}
VAState.copy=function(text,btn){
  function done(){if(!btn)return;var t=btn.textContent;btn.classList.add('vs-copied');btn.textContent='Copied';setTimeout(function(){btn.textContent=t;btn.classList.remove('vs-copied')},1400)}
  function old(){var a=document.createElement('textarea');a.value=text;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){};a.remove();done()}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done,old);else old()};
window.VAState=VAState;
})();`;
