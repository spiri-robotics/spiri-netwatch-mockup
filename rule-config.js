// A deliberately small EPL interpreter for the offline simulator.
const RuleConfig = (() => {
  const signatureRule = Object.freeze({
    id:'w-transfer-signature',label:'Virus signature detected',on:true,act:'alarm',keep:'retained',
    epl:"select * from RequestEvent\nwhere eventType = 'virus_detected'",
    message:'{{direction}} · {{filename}} · {{username}} ({{ip}}) · {{signature}}'
  });
  const defaults = [
    {id:'w-robots',label:'robots.txt',act:'alert',epl:"select * from RequestEvent\nwhere resourcePath = '/robots.txt'"},
    {id:'w-signin',label:'Fresh sign-in',act:'note',epl:"select * from RequestEvent\nwhere eventType = 'login_succeeded'"},
    {id:'w-failed-login',label:'Failed login',message:'Login failed for {{username}} from {{ip}} in {{city}} at {{time}}',act:'warning',epl:`select f.* from pattern [
  every f=RequestEvent(eventType = 'login_failed') ->
  (timer:interval(3 minutes) and not
    RequestEvent(eventType = 'login_succeeded' and username = f.username))
]`}
  ].map(w=>({...w,on:true,keep:'1'}));
  const geographic = (km=1500,minutes=0) => 'select * from SessionPairEvent\nwhere distanceKm > '+km+
    (minutes ? ' and idleMinutes <= '+minutes : '');
  defaults.push({id:'w-geographic',label:'Geographically distinct sign-ins',act:'mark',keep:'session',on:false,epl:geographic()});
  const streamOf = source => /^\s*select\s*\*\s*from\s+SessionPairEvent\b/i.test(source) ? 'SessionPairEvent' : 'RequestEvent';
  const fields = {
    RequestEvent:['eventType','resourcePath','url','username','outcome','ip','network','bytesDownloaded','direction','filename','signature'],
    SessionPairEvent:['username','distanceKm','idleMinutes','cityA','cityB']
  };
  function messageFields(stream) {
    return [...fields[stream],...(stream==='RequestEvent'?['city','networkName']:[]),'time'];
  }
  // Plain text substitutions only. Inputs are event fields, never expressions.
  function compileMessage(text,stream) {
    const allowed=messageFields(stream);
    const parts=text.split(/\{\{\s*(\w+)\s*\}\}/g);
    for (const [i,part] of parts.entries()) {
      if (i%2 && !allowed.includes(part)) throw Error('Unknown message field “'+part+'” for '+stream+'.');
      if (!(i%2) && /[{}]/.test(part)) throw Error('Use double braces around fields, like {{username}}.');
    }
    return row=>parts.map((part,i)=>{
      if (!(i%2)) return part;
      const value=row[part];
      if (value==null || value==='') return part==='username'?'anonymous':'unknown';
      if (part==='distanceKm') return String(Math.round(value));
      if (part==='idleMinutes') return Number.isFinite(value)?String(Math.floor(value)):'unknown';
      return String(value);
    }).join('');
  }
  function compile(source,stream=streamOf(source)) {
    const tokens = source.match(/'(?:\\.|[^'\\])*'|\d+(?:\.\d+)?|\w+|->|!=|>=|<=|\S/g) || [];
    let i=0;
    function take(word) {
      if (tokens[i]?.toLowerCase()!==word) return false;
      i++;
      return true;
    }
    function expect(word) {
      if (!take(word)) throw Error('Expected '+word+' near '+(tokens[i] || 'end of statement')+'.');
    }
    function condition() {
      const field = tokens[i++], op = tokens[i++]?.toLowerCase(), raw = tokens[i++];
      if (!fields[stream].includes(field)) throw Error('Expected a '+stream+' field near '+(field || 'end of statement')+'.');
      const numeric = ['distanceKm','idleMinutes','bytesDownloaded'].includes(field);
      if (numeric ? !/^\d+(\.\d+)?$/.test(raw) : !/^'.*'$/s.test(raw))
        throw Error('Use '+(numeric?'a number':'a single-quoted string')+' for '+field+'.');
      const value = numeric ? Number(raw) : raw.slice(1,-1).replace(/\\(['\\])/g,'$1');
      if (op==='regexp' && !numeric) {
        const rx = new RegExp('^(?:'+value+')$');
        return row => row[field]!=null && rx.test(row[field]);
      }
      const compare = new Map([['=',x=>x===value],['!=',x=>x!==value],['>',x=>x>value],
        ['>=',x=>x>=value],['<',x=>x<value],['<=',x=>x<=value]]).get(op);
      if (!compare) throw Error('Unsupported comparison for '+field+'.');
      return row => row[field]!=null && compare(row[field]);
    }
    function predicates(correlated=false) {
      const conditions=[condition()];
      while (take('and')) {
        if (correlated && tokens[i+2]==='f' && tokens[i+3]==='.') {
          key=tokens[i++];
          if (!['username','ip','network'].includes(key)) throw Error('Correlate by username, ip or network.');
          for (const word of ['=','f','.',key]) expect(word);
          break;
        }
        conditions.push(condition());
      }
      if (correlated && !key) throw Error('End the follow-up with and username = f.username, or use ip or network.');
      return row=>conditions.every(fn=>fn(row));
    }
    expect('select');
    let test, cancel, delay, key;
    if (take('*')) {
      expect('from'); expect(stream.toLowerCase()); expect('where');
      test=predicates();
    } else {
      if (stream!=='RequestEvent') throw Error('Select * from SessionPairEvent for this rule.');
      for (const word of ['f','.','*','from','pattern','[','every','f','=','requestevent','(']) expect(word);
      test=predicates();
      for (const word of [')','->','(','timer',':','interval','(']) expect(word);
      const n=Number(tokens[i++]);
      const unit=tokens[i++]?.toLowerCase();
      delay=n*new Map([['second',1000],['seconds',1000],['minute',60000],['minutes',60000],['hour',3600000],['hours',3600000]]).get(unit);
      if (!Number.isInteger(n) || !(delay>=1000 && delay<=86400000)) throw Error('Use a whole interval from 1 second to 24 hours.');
      for (const word of [')','and','not','requestevent','(']) expect(word);
      cancel=predicates(true);
      for (const word of [')',')',']']) expect(word);
    }
    take(';');
    if (i!==tokens.length) throw Error('Unexpected “'+tokens[i]+'”. This demo supports one statement and AND filters.');
    return {stream,test,cancel,key,delay,pending:new Map(),matches:0,enabledAt:0};
  }
  // Both preview and live processing receive chronological rows. The simulator
  // coalesces retries per key and includes success at the deadline.
  function advance(query,batch,now,issue) {
    const {pending,key,delay,test,cancel}=query;
    function match(row,time) { query.matches++; issue(row,time); }
    for (const row of batch) {
      if (row.t>now || row.t<query.enabledAt) continue;
      if (!cancel) { if (test(row)) match(row,row.t); continue; }
      const id=row[key];
      if (id==null) continue;
      const p=pending.get(id);
      if (p && row.t>p.t+delay) { match(p,now); pending.delete(id); }
      else if (p && row.t>p.t && cancel(row)) pending.delete(id);
      if (!pending.has(id) && test(row)) pending.set(id,row);
    }
    for (const [id,row] of pending) if (row.t+delay<=now) {
      match(row,now);
      pending.delete(id);
    }
  }
  // One action per user as they enter the matching set. A held action can
  // expire or be cleared independently of the underlying session condition.
  function advancePairs(query,pairs,keyOf,issue) {
    const current=new Set();
    for (const [s,pair] of pairs) {
      const key=keyOf(s);
      if (!current.has(key) && !query.users?.has(key)) issue(s,pair);
      current.add(key);
    }
    query.users=current;
    query.matches=current.size;
  }
  function urlFilter(re) {
    return 'url regexp '+ "'" + ('.*(?:'+re+').*').replace(/[\\']/g,"\\$&") + "'";
  }
  return {signatureRule,compile,compileMessage,messageFields,streamOf,advance,advancePairs,defaults,geographic,fields,urlFilter};
})();
if (typeof module!=='undefined') module.exports=RuleConfig;
