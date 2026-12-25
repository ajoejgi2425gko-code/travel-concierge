const form = document.getElementById('tripForm');
const $ = (id) => document.getElementById(id);
const value = (id) => $(id).value.trim();
const checked = (id) => [...document.querySelectorAll(`#${id} input:checked`)].map(x => x.value);
const clean = (v) => v && v.trim() ? v.trim() : '指定なし';

const startDateInput = $('startDate');
const endDateInput = $('endDate');
const durationSelect = $('duration');
const dateHelp = $('dateHelp');

function updateDurationFromDates() {
  const start = startDateInput.value;
  const end = endDateInput.value;

  // 帰着日は出発日より前に設定できないようにする
  endDateInput.min = start || '';
  if (start && end && end < start) {
    endDateInput.value = '';
  }

  if (startDateInput.value && endDateInput.value) {
    const [sy, sm, sd] = startDateInput.value.split('-').map(Number);
    const [ey, em, ed] = endDateInput.value.split('-').map(Number);
    const startUtc = Date.UTC(sy, sm - 1, sd);
    const endUtc = Date.UTC(ey, em - 1, ed);
    const nights = Math.round((endUtc - startUtc) / 86400000);
    const calculated = nights === 0 ? '日帰り'
      : nights === 1 ? '1泊2日'
      : nights === 2 ? '2泊3日'
      : nights === 3 ? '3泊4日'
      : '4泊以上';
    durationSelect.value = calculated;
    durationSelect.disabled = true;
    dateHelp.textContent = `選択した日付から「${calculated}」と自動計算しました。日付を消すと、日程を自由に選べます。`;
  } else {
    if (durationSelect.disabled) durationSelect.value = '未定・提案してほしい';
    durationSelect.disabled = false;
    dateHelp.textContent = '日付を両方選ぶと泊数を自動計算します。日程が未定なら、日付は空欄のままで大丈夫です。';
  }
}

startDateInput.addEventListener('change', updateDurationFromDates);
endDateInput.addEventListener('change', updateDurationFromDates);

function buildPrompt() {
  const destination = clean(value('destination'));
  const startDate = value('startDate');
  const endDate = value('endDate');
  const dates = startDate && endDate ? `${startDate} ～ ${endDate}`
    : startDate ? `出発日：${startDate}（帰着日は未定）`
    : endDate ? `帰着日：${endDate}（出発日は未定）`
    : '未定';
  const styles = checked('styles');
  const interests = checked('interests');
  const lines = [
`あなたは、旅行計画の立案に精通した経験豊富な旅行コンシェルジュです。以下の条件をもとに、実行しやすく満足度の高い旅行プランを日本語で提案してください。`,
'',
'【旅行の条件】',
`・旅行先の範囲：${value('area')}`,
`・希望する旅行先：${destination}`,
`・出発地：${clean(value('departure'))}`,
`・日程：${value('duration')}`,
`・出発日・帰着日：${dates}`,
`・旅行スタイル：${styles.length ? styles.join('、') : '指定なし'}`,
`・人数：大人${value('adults')}人、子ども${value('children')}`,
`・子どもの年齢：${$('children').selectedIndex?clean(value('ages')):'該当なし'}`,
`・予算：${value('budget')}（${value('budgetBasis')}）`,
`・主な移動手段：${value('transport')}`,
`・宿泊の希望：${value('stay')}`,
`・宿泊施設の条件：${clean(value('stayWish'))}`,
`・食事の希望：${clean(value('food'))}`,
`・興味・関心：${interests.length ? interests.join('、') : '指定なし'}`,
`・旅行のペース：${value('pace')}`,
`・避けたいこと・配慮事項：${clean(value('avoid'))}`,
`・その他の希望：${clean(value('extra'))}`,
'',
'【今回の判断】'+value('detail')+'。'+value('research')+'。スマホで読める日本語で、候補の比較は自分で行い、おすすめ1案を最初に示す。',
'目的地の指定があれば尊重。空欄・未定・地域だけなら、出発地からの往復時間、現地で使える時間、季節、費用、希望を比べて具体的な行き先を1つ選び、選定理由と見送った別案との違いを一言。未定事項は仮定して旅程まで示す。場所の特定が不可欠な場合のみ一問。予約済みの予定を優先し、時間や予算に無理があれば先に伝え、何を減らすか明示。',
'【予算】1人分か全員分かを守り、大人・子どもを分け、往復交通・宿泊・現地移動・食事・体験の概算を同じ通貨で加算。合計の上下限と予算との差を検算。人数不明や子ども料金は仮定を明記。未確認料金は概算、予約の成立・空席・時刻表を創作しない。営業時間や休業・交通は公式を優先し、確認できた情報に確認日とURL。検索不能なら明記。',
'【旅程】出発地から帰着まで、各日1つの表「開始｜終了｜正式な場所｜行動・移動手段」。現地時刻で重複なく、移動・乗換・荷物回収・食事・休憩・帰りの余裕も確保。日帰りなら宿泊なし。泊まりは翌日の移動を考え宿泊エリアと理由を提案。未予約の宿は周辺駅を目印に。海外は時差・日付変更、車は駐車と休憩を考慮。雨や遅れで省く予定と近い代案を一言。',
'【Google マップ】上の案だけを対象に日別に「徒歩経路」「車の経路」「公共交通の経路」等のクリック可能なMarkdownリンクを必ず出す。https://www.google.com/maps/dir/?api=1&origin=出発&destination=到着&travelmode=walking の値を正式な施設名＋市区町村でURLエンコードして置換。徒歩walking・車drivingは途中の立ち寄り先を&waypoints=経由地1%7C経由地2 で最大3か所、続きは前の終点から。公共交通transitは各区間別。連続重複・代案・航空区間を除き、順序と帰路を照合。検索リンク不可。',
startDate&&endDate&&value('destination')&&!/未定|おまかせ|決まって/.test(destination)?'日付・行き先指定あり。今回の回答でファイルも添付。':'今は仮案と経路まで。最後に行き先の了承と未確定の日付だけ尋ね、同じ会話で確定後にファイルを作る。',
'【カレンダー】日程・目的地確定時はGoogleカレンダー用trip-plan.icsを実際に作成しダウンロードリンクで添付。全日程を単一のUTF-8 RFC5545形式VCALENDARにし、表の各行に1つのVEVENT。固有UID・DTSTAMP・DTSTART・DTEND・SUMMARY・LOCATION必須。各地点の現地時刻からUTCに変換しZ付きで記録。日付またぎを含め表と全件照合。仮予定は明示。代案・通知・招待・個人情報なし。PC版での取り込み方を一言。生成できない場合は明記し、架空のリンクやコードを出さない。',
$('packing').checked?'【旅の準備】最後にこの季節・旅先・同行者ならではの要予約事項を期限順に、持ち物を優先順に。Google Keepにコピーしやすい1行1項目、合計8行まで。':''
  ];
  return lines.join('\n');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!$('basics').hidden) { $('forward').click(); return; }
  $('promptOutput').value = buildPrompt();
  $('result').classList.remove('hidden');
  $('copyStatus').textContent = '';
  tripStage(3);
});

$('copyButton').addEventListener('click', async () => {
  const text = $('promptOutput').value;
  try {
    await navigator.clipboard.writeText(text);$('copyButton').textContent='✓ 相談文をコピーしました';
    $('copyStatus').textContent = 'コピーしました。ChatGPTなどの入力欄に貼り付けてください。';
  } catch {
    $('review').open=true;$('promptOutput').focus();
    $('promptOutput').select();
    let ok=false;try{ok=document.execCommand('copy')}catch{}
    $('copyStatus').textContent = ok ? 'コピーしました。' : '文章を選択しました。コピーしてください。';
  }
});

$('shareButton').addEventListener('click', async () => {
  const text = $('promptOutput').value;
  if (navigator.share) {
    try { await navigator.share({title: '旅行プラン作成プロンプト', text}); }
    catch (err) { if (err.name !== 'AbortError') $('copyStatus').textContent = '共有できませんでした。コピー機能をご利用ください。'; }
  } else {
    try {
      await navigator.clipboard.writeText(text);
      $('copyStatus').textContent = 'この端末では共有機能に対応していないため、文章をコピーしました。';
    } catch {
      $('copyStatus').textContent = 'コピー機能をご利用ください。';
    }
  }
});

function tripStage(n,focus=true){
 document.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-current',+b.dataset.step===n?'step':'false'))
 if(n===3){$('copyButton').textContent='相談文をコピー';$('review').open=$('guide').open=false}
 $('basics').hidden=n!==1
 $('wishes').hidden=n!==2
 $('result').classList.toggle('hidden',n!==3)
 $('counter').textContent=n+' / 3'
 document.querySelector('.meter i').style.width=n*100/3+'%'
 const scene=document.querySelector('.scene'),title=scene.querySelector('h2')
 scene.style.backgroundPosition='center '+(n-1)*50+'%'
 title.textContent=['どこへ旅に出ようか？','旅先で何を楽しみたい？','相談文ができたよ。AIに貼り付けてね！'][n-1]
 if(n===3)$('recap').textContent=[value('destination')||'行き先はおまかせ',value('duration'),checked('interests').join('・')].filter(Boolean).join(' ／ ')
 if(focus){title.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}
}
(()=>{
 const key='travel-concierge-draft-v3'
 const inputs=Array.from(form.querySelectorAll('select,input,textarea:not([readonly])'))
 const name=x=>x.id||x.closest('.choice-grid').id+':'+x.value
 function refresh(){
  $('kidAge').hidden=value('children')==='0人'&&!value('ages')
  for(const el of form.querySelectorAll('details')){
   const num=el.querySelectorAll('input:checked').length
   el.querySelector('summary').dataset.total=num?'（'+num+'件）':''
  }
 }
 function save(){
  refresh()
  try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(inputs.map(x=>[name(x),x.type==='checkbox'?x.checked:x.value]))))
  $('draftStatus').textContent='相談条件をこのブラウザに保存しました'}catch{$('draftStatus').textContent='この環境では相談条件を保存できません'}
 }
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved){for(const x of inputs){
   const v=saved[name(x)]
   if(x.type==='checkbox')x.checked=v===true
   else if(typeof v==='string'&&(x.tagName!=='SELECT'||[...x.options].some(o=>o.value===v)))x.value=v
  }
  $('draftStatus').textContent='前回の相談条件を復元しました'}
 }catch{}
 updateDurationFromDates();refresh();tripStage(1,false)
 form.addEventListener('input',save);form.addEventListener('change',save)
 $('forward').onclick=()=>{updateDurationFromDates();if(form.reportValidity()){save();tripStage(2)}}
 $('backTrip').onclick=$('editTrip').onclick=()=>tripStage(1)
 $('clearTrip').onclick=()=>{
  if(!confirm('相談条件を消去しますか？ 保存済みの旅行プランは残ります。'))return
  form.reset();$('promptOutput').value='';updateDurationFromDates();refresh();tripStage(1)
  try{localStorage.removeItem(key);$('draftStatus').textContent='相談条件をリセットしました'}catch{$('draftStatus').textContent='保存内容を削除できませんでした'}
 }
})()

document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const n=+b.dataset.step;if(n===1)return tripStage(1);if(!$('basics').hidden)$('forward').click();if($('basics').hidden){if(n===2)tripStage(2);else form.requestSubmit()}})

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', async () => {try{const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});let requested=false, controlled=!!navigator.serviceWorker.controller;
navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(requested){location.reload();return;}
  if(controlled)document.getElementById('tcUpdateBanner').hidden=false;
  controlled=true;
});const showUpdate=()=>{const el=document.getElementById('tcUpdateBanner');if(el)el.hidden=false;};if(reg.waiting&&navigator.serviceWorker.controller)showUpdate();reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)showUpdate();});});document.getElementById('tcUpdateButton')?.addEventListener('click',()=>{if(!confirm('未保存の入力は失われます。更新しますか？'))return;requested=true;if(reg.waiting)reg.waiting.postMessage({type:'SKIP_WAITING'});else location.reload();});reg.update().catch(()=>{});}catch{}});
}
