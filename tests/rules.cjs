const {test} = require('node:test');
const assert = require('node:assert/strict');
const rules = require('../rule-config.js');
const [robots,login,failed] = rules.defaults.map(w=>w.epl);
test('request, pair and path filters use their own event fields',()=>{
  assert(rules.compile(robots).test({resourcePath:'/robots.txt'}));
  assert(!rules.compile(login).test({eventType:'login_failed'}));
  const pair=rules.compile(rules.geographic(1500,5),'SessionPairEvent');
  assert(pair.test({distanceKm:2000,idleMinutes:5}));
  assert(!pair.test({distanceKm:2000,idleMinutes:6}));
  const query=rules.compile("select * from RequestEvent where "+rules.urlFilter('^demo\\.ca/api(/|$)')+' and bytesDownloaded >= 10');
  assert(query.test({url:'demo.ca/api/v1',bytesDownloaded:10}));
  assert(!query.test({url:'demoXca/api/v1',bytesDownloaded:100}));
});
test('invalid and unsupported EPL is rejected',()=>{
  for (const text of [robots+'; '+login,robots.replace('resourcePath','cityA'),login.replace('=', 'like'),
    failed.replace('3 minutes','0 seconds'),failed.replace('f.username','f.network'),failed.replace('and username = f.username','')])
    assert.throws(()=>rules.compile(text));
});
const failure = (t,username) => ({t,username,eventType:'login_failed'});
const success = (t,username) => ({t,username,eventType:'login_succeeded'});
function createRun() {
  const w=rules.compile(failed);
  const issues=[];
  return (now,...batch)=>{
    rules.advance(w,batch,now,(e,t)=>issues.push([e.username,t]));
    return [...issues];
  };
}
test('a preview can expire a timer without consuming a live match',()=>{
  const live=createRun(),preview=createRun();
  const e=failure(100,'b');
  assert.deepEqual(live(100,e),[]);
  assert.deepEqual(preview(180100,e),[['b',180100]]);
  assert.deepEqual(live(180100,success(200,'b')),[]);
});
test('only a later success for the same account cancels a pending warning', () => {
  const tick = createRun();
  assert.deepEqual(tick(0,failure(-1,'old'),failure(0,'a'),failure(0,'b')),[]);
  assert.deepEqual(tick(179999,success(500,'other'),failure(90000,'b')),[]);
  assert.deepEqual(tick(180000,success(180000,'a')),[['b',180000]]);
  assert.deepEqual(tick(200000),[['b',180000]]);
});
test('late successes leave the issue intact even within one update', () => {
  const tick = createRun();
  assert.deepEqual(tick(181000,failure(0,'a'),success(180001,'a')),[['a',181000]]);
});
test('the shared editor can infer each example stream and rejects unrelated fields',()=>{
  const streams=rules.defaults.map(w=>rules.compile(w.epl).stream);
  assert.deepEqual(streams,['RequestEvent','RequestEvent','RequestEvent','SessionPairEvent']);
  assert.equal(rules.compile(' SELECT * FROM SessionPairEvent WHERE distanceKm > 50').stream,'SessionPairEvent');
  assert.throws(()=>rules.compile('select * from SessionPairEvent where bytesDownloaded > 10'));
  assert.throws(()=>rules.compile('select * from RequestEvent where distanceKm > 50'));
});
test('a session action fires once per user until their condition clears, including after reload',()=>{
  const q=rules.compile(rules.geographic());
  const users=[];
  const scan=(query,...names)=>rules.advancePairs(query,names.map(name=>[{name},{}]),s=>s.name,s=>users.push(s.name));
  scan(q,'a','a','b');
  assert.equal(q.matches,2);
  scan(q,'a','b');
  const restored=rules.compile(rules.geographic());
  restored.users=new Set([...q.users]);
  scan(restored,'a','b');
  assert.deepEqual(users,['a','b']);
  scan(restored,'b');
  scan(restored,'a','b');
  assert.deepEqual(users,['a','b','a']);
});
test('a timed warning describes the original failed attempt, not a later retry',()=>{
  const rule=rules.defaults.find(w=>w.id==='w-failed-login');
  const query=rules.compile(rule.epl);
  const render=rules.compileMessage(rule.message,query.stream);
  const original={...failure(100,'alice'),ip:'192.0.2.8',city:'Halifax',time:'12:00:00'};
  const retry={...original,t:30100,ip:'192.0.2.9',time:'12:00:30'};
  const warnings=[];
  rules.advance(query,[original,retry],180100,row=>warnings.push(render(row)));
  assert.deepEqual(warnings,['Login failed for alice from 192.0.2.8 in Halifax at 12:00:00']);
});
test('message fields are stream specific and substitutions are plain text',()=>{
  const format=rules.compileMessage('{{ username }} · {{cityA}} to {{cityB}} · {{distanceKm}} km','SessionPairEvent');
  assert.equal(format({username:'{{cityA}}',cityA:'Ottawa',cityB:'Halifax',distanceKm:953.7}),'{{cityA}} · Ottawa to Halifax · 954 km');
  for (const invalid of ['{{ip}}','{{constructor}}','{{username','{{a + b}}'])
    assert.throws(()=>rules.compileMessage(invalid,'SessionPairEvent'));
  assert.equal(rules.compileMessage('{{username}} · {{ip}}','RequestEvent')({}),'anonymous · unknown');
});
test('signature rule uses the transfer verdict and captures both directions',()=>{
  const rule=rules.signatureRule;
  const q=rules.compile(rule.epl), format=rules.compileMessage(rule.message,q.stream);
  const row={username:'sam',ip:'192.0.2.5',filename:'report.zip',signature:'Demo.TestSignature'};
  assert(!q.test({...row,eventType:'request'}));
  for (const direction of ['upload','download']) {
    const event={...row,direction,eventType:'virus_detected'};
    assert(q.test(event));
    assert.equal(format(event),direction+' · report.zip · sam (192.0.2.5) · Demo.TestSignature');
  }
});
