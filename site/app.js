'use strict';
const main = document.getElementById('main');
const nav = document.getElementById('course-nav');
const dialog = document.getElementById('search-dialog');
const search = document.getElementById('search-input');
const storage = {
  get(key, fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}},
  set(key,val){try{localStorage.setItem(key,JSON.stringify(val))}catch{}}
};
let lessons=[], groups=[], completed=new Set(), active='inicio';
const descriptions = {
  'Fundamentos':'Instale o ambiente e pratique os primeiros contratos, coleções e strings.',
  'Modelo de memória':'Domine ownership, borrowing, lifetimes e smart pointers.',
  'Modelagem e APIs':'Modele domínio com tipos, traits, erros, módulos e iterators.',
  'Qualidade e testes':'Organize testes, use test doubles e propriedades.',
  'Concorrência':'Threads, sincronização, channels e programação assíncrona.',
  'Arquitetura e produção':'Portas, idempotência, eventos, resiliência e performance.',
  'Projeto final':'Uma API HTTP testável e um roteiro para evolução.'
};
const escapeHtml = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize = s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const duration = n => n>=60 ? Math.floor(n/60)+'h '+(n%60?String(n%60).padStart(2,'0')+'min':'') : n+' min';
const getHash=()=>{try{return decodeURIComponent(location.hash.slice(1))||'inicio'}catch{return 'inicio'}};
const readTheme=()=>storage.get('rustlab-theme',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
const setTheme=theme=>{document.documentElement.dataset.theme=theme;storage.set('rustlab-theme',theme);document.getElementById('theme-toggle').textContent=theme==='dark'?'☀':'◐'};
setTheme(readTheme());
document.getElementById('theme-toggle').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
function navLink(key,title,lesson=false){
  return '<a class="nav-link '+(active===key?'active ':'')+(completed.has(key)?'completed':'')+'" href="#'+escapeHtml(key)+'" '+(active===key?'aria-current="page"':'')+'>'+(lesson?'<span class="status-dot" aria-hidden="true"></span>':'')+'<span>'+escapeHtml(title)+'</span></a>';
}
function renderNav(){
  const count=completed.size, percent=Math.round(100*count/lessons.length);
  document.getElementById('progress-count').textContent=percent+'%';
  document.getElementById('progress-detail').textContent=count+' de '+lessons.length+' capítulos concluídos';
  document.getElementById('progress-bar').style.width=percent+'%';
  document.querySelector('.progress-track').setAttribute('aria-valuenow',String(percent));
  nav.innerHTML='<div class="nav-group">'+navLink('inicio','Visão geral')+navLink('comparativo','Comparativo Java e .NET')+navLink('projetos','Projetos e execução')+'</div>'+groups.map(g=>'<div class="nav-group"><p class="nav-group-title">'+escapeHtml(g.name)+'</p>'+g.lessons.map(l=>navLink(l.slug,l.title,true)).join('')+'</div>').join('');
}
function button(href,text,primary=false){return '<a class="button '+(primary?'primary':'')+'" href="#'+escapeHtml(href)+'">'+escapeHtml(text)+'</a>'}
function highlightRust(code) {
  const tokens = /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b(?:as|async|await|break|const|continue|crate|dyn|else|enum|extern|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|type|unsafe|use|where|while|true|false)\b)/g;
  let out='', last=0;
  for(const match of code.matchAll(tokens)){
    out+=escapeHtml(code.slice(last,match.index));
    const cls=match[0].startsWith('//')?'comment':match[0].startsWith('"')?'string':'keyword';
    out+='<span class="'+cls+'">'+escapeHtml(match[0])+'</span>';
    last=match.index+match[0].length;
  }
  return out+escapeHtml(code.slice(last));
}
function codeBlock(code,label='Código'){
  const id='code-'+Math.random().toString(36).slice(2);
  return '<div class="code-block"><div class="code-head"><span>'+escapeHtml(label)+'</span><button class="copy-button" data-copy-id="'+id+'">Copiar</button></div><pre><code id="'+id+'">'+(label.endsWith('.rs')?highlightRust(code.trim()):escapeHtml(code.trim()))+'</code></pre></div>';
}
function command(text){
  const id='cmd-'+Math.random().toString(36).slice(2);
  return '<div class="command"><code id="'+id+'">'+escapeHtml(text)+'</code><button data-copy-id="'+id+'">Copiar</button></div>';
}
function renderHome(){
  const minutes=lessons.reduce((sum,l)=>sum+l.minutes,0);
  const next=lessons.find(l=>!completed.has(l.slug))??lessons[0];
  const tracks=groups.map((g,i)=>'<a class="module-card" href="#'+g.lessons[0].slug+'"><span class="module-num">'+String(i+1).padStart(2,'0')+'</span><h3>'+escapeHtml(g.name)+'</h3><p>'+escapeHtml(descriptions[g.name])+'</p><div class="module-meta"><span>'+g.lessons.length+' capítulos · '+g.lessons.filter(l=>completed.has(l.slug)).length+' concluídos</span><span class="module-arrow" aria-hidden="true">→</span></div></a>').join('');
  main.innerHTML=`<section class="home-header"><div><p class="eyebrow">Rust · Do primeiro teste à arquitetura</p><h1>Aprenda Rust <span>com testes.</span></h1><p class="lead">Uma trilha prática para desenvolvedores backend. Domine a linguagem, escreva software confiável e compare decisões técnicas com Java e C#/.NET.</p><div class="actions">${button(next.slug, completed.size?'Continuar trilha →':'Começar a trilha →',true)}${button('comparativo','Comparar tecnologias')}</div></div>
  <div class="hero-code"><div class="hero-code-bar"><span class="dots"><i></i><i></i><i></i></span><span>src/lib.rs</span><span>Rust</span></div><pre><span class="keyword">#[test]</span>
<span class="keyword">fn</span> transfer_is_safe() {
    <span class="keyword">let mut</span> saldo = 100;
    assert_eq!(
        withdraw(&amp;mut saldo, 40),
        Ok(())
    );
    assert_eq!(saldo, 60);
}

<span class="comment">$ cargo test</span>
<span class="success">✓ tests passed</span></pre></div></section>
  <div class="stats"><div class="stat"><strong>${lessons.length}</strong><small>capítulos</small></div><div class="stat"><strong>${groups.length}</strong><small>módulos</small></div><div class="stat"><strong>~${Math.round(minutes/60)}h</strong><small>de estudo sugerido</small></div></div>
  <section><div class="section-head"><h2>Sua trilha de aprendizado</h2><p>Do básico ao projeto final</p></div><div class="module-grid">${tracks}</div></section>
  <h2>Como estudar</h2><p class="lead">Leia o conceito, escreva o teste que falha, implemente o mínimo para fazê-lo passar e refatore. Depois resolva o desafio sem consultar a solução. Execute os laboratórios localmente.</p><div class="actions">${button('projetos','Preparar ambiente e executar laboratórios')}</div>`;
}
function renderLesson(l){
  const i=lessons.indexOf(l);
  const marked=completed.has(l.slug);
  const cli=l.slug==='api-pagamentos'||l.slug==='async-tokio' ? 'cargo test --manifest-path projects/payment-api/Cargo.toml' : 'cargo test --manifest-path labs/Cargo.toml '+l.slug.replaceAll('-','_')+'::tests';
  main.innerHTML='<article class="article"><p class="breadcrumb"><a href="#inicio">Trilha</a> / '+escapeHtml(l.group)+'</p><h1>'+escapeHtml(l.title)+'</h1><div class="article-meta"><span>Capítulo '+(i+1)+' de '+lessons.length+'</span><span>'+l.minutes+' min</span><span '+(marked?'class="done"':'')+'>'+ (marked?'Concluído':'Leitura e laboratório') +'</span></div><p class="lead">'+escapeHtml(l.goal)+'</p><h2>Entenda o conceito</h2><p>'+escapeHtml(l.concept)+'</p><h2>Pratique com testes</h2><div class="callout"><strong>Red → Green → Refactor</strong><p>Comece pelo comportamento esperado. Faça o teste falhar (Red), implemente o mínimo (Green), depois melhore o código mantendo os testes verdes.</p></div><ol class="steps">'+l.steps.map(s=>'<li>'+escapeHtml(s)+'</li>').join('')+'</ol>'+
    (l.code?'<h2>Exemplo de referência</h2><p>Este é o estado esperado após o ciclo. Tente primeiro escrever o teste e a implementação sem copiar a solução.</p>'+codeBlock(l.code,l.source)+command(cli):'')+
    (l.extra?'<div class="callout"><strong>Nota de laboratório</strong><p>'+escapeHtml(l.extra)+'</p></div>':'')+
    '<h2>Desafio</h2><p>'+escapeHtml(l.exercise)+'</p><h2>Se você vem de Java ou .NET</h2><div class="compare-grid"><div class="compare-card"><h3>Java</h3><p>'+escapeHtml(l.java)+'</p></div><div class="compare-card"><h3>C# / .NET</h3><p>'+escapeHtml(l.dotnet)+'</p></div></div><h2>Leitura complementar</h2><a class="ref-link" href="'+escapeHtml(l.ref)+'" target="_blank" rel="noopener noreferrer">Documentação e referência técnica ↗</a>'+
    '<div class="complete-bar"><div><strong>'+ (marked?'Capítulo concluído':'Terminou o laboratório?')+'</strong><p>Seu progresso fica salvo neste navegador.</p></div><button class="button '+(marked?'':'primary')+'" id="complete">'+(marked?'Desmarcar conclusão':'Marcar como concluído')+'</button></div>'+
    '<div class="next-prev">'+(i>0?button(lessons[i-1].slug,'← '+lessons[i-1].title):button('inicio','← Voltar à trilha'))+(i<lessons.length-1?button(lessons[i+1].slug,lessons[i+1].title+' →',true):button('projetos','Ver próximos passos →',true))+'</div></article>';
  document.getElementById('complete').addEventListener('click',()=>{if(completed.has(l.slug))completed.delete(l.slug);else completed.add(l.slug);storage.set('rustlab-progress-v1',[...completed]);renderNav();renderLesson(l);document.getElementById('complete').focus({preventScroll:true});});
}
const matrix=[
['Execução','Código nativo, sem GC obrigatório','Normalmente JVM/JIT; AOT disponível por ferramentas','Normalmente CLR/JIT; Native AOT disponível'],
['Memória','Ownership, borrowing, RAII; unsafe é uma fronteira','GC gerenciado, referências, AutoCloseable','GC gerenciado, value/reference types, IDisposable'],
['Erros','Result e Option, panic para falhas não recuperáveis','Exceptions, Optional, tipos de resultado próprios','Exceptions, nullable e tipos de resultado próprios'],
['Polimorfismo','Traits, generics, dyn Trait','Interfaces, generics, sealed types','Interfaces, generics, records'],
['Concorrência','Threads, Send/Sync, Mutex, channels; Tokio','Executors, locks, CompletableFuture, virtual threads','Task, async/await, Channels, locks'],
['Backend HTTP','Axum, Actix Web, tonic','Spring Boot, Quarkus, Micronaut','ASP.NET Core, gRPC'],
['Persistência','SQLx, Diesel, SeaORM','JDBC, JPA, jOOQ','EF Core, Dapper'],
['Testes','cargo test, proptest, Criterion','JUnit, Mockito, JMH, Testcontainers','xUnit, NUnit, Moq, BenchmarkDotNet'],
['Ergonomia','Curva maior no modelo de memória; controle explícito','Ecossistema corporativo amplo, tooling e frameworks','Ecossistema corporativo amplo, tooling e DI']
];
function renderComparison(){
  main.innerHTML='<article class="article"><p class="eyebrow">Decisões arquiteturais</p><h1>Rust × Java × .NET</h1><p class="lead">Três stacks de backend fortes, com modelos de execução e compromissos diferentes. Escolher por requisitos, equipe e evidência é melhor que escolher por moda.</p><div class="table-wrap"><table class="matrix"><thead><tr><th>Critério</th><th>Rust</th><th>Java</th><th>C# / .NET</th></tr></thead><tbody>'+matrix.map(row=>'<tr>'+row.map((item,i)=>i===0?'<th scope="row">'+escapeHtml(item)+'</th>':'<td>'+escapeHtml(item)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><h2>Quando avaliar cada stack</h2><div class="project-card"><h3>Rust</h3><p>Componentes com restrições de memória, infraestrutura, ferramentas CLI, bibliotecas nativas, I/O de alto volume e serviços em que previsibilidade de recursos importa. Valide a maturidade das dependências e a expertise da equipe.</p></div><div class="project-card"><h3>Java</h3><p>Serviços transacionais, integração de sistemas legados, APIs corporativas e ecossistemas já padronizados em JVM. Virtual threads podem simplificar concorrência orientada a I/O.</p></div><div class="project-card"><h3>C# / .NET</h3><p>APIs e aplicações corporativas com ASP.NET Core, integrações no ecossistema Microsoft e ampla capacidade cross-platform. Avalie JIT/AOT e o impacto de bibliotecas.</p></div><h2>Mesmo contrato, três abordagens</h2><p>Exemplo: sacar um valor positivo somente se houver saldo suficiente. Compare o contrato de retorno, não apenas linhas de código.</p>'+codeBlock(`fn withdraw(balance: u64, amount: u64) -> Option<u64> {
    if amount == 0 { return None; }
    balance.checked_sub(amount)
}
#[test]
fn rejects_insufficient() {
    assert_eq!(withdraw(100, 101), None);
}`,'Rust — lib.rs')+codeBlock(`static OptionalLong withdraw(long balance, long amount) {
    if (amount <= 0 || balance < amount)
        return OptionalLong.empty();
    return OptionalLong.of(balance - amount);
}
// JUnit
@Test
void rejectsInsufficient() {
    assertTrue(withdraw(100, 101).isEmpty());
}`,'Java — JUnit (trecho)')+codeBlock(`static ulong? Withdraw(ulong balance, ulong amount) =>
    amount == 0 || amount > balance ? null : balance - amount;

// xUnit
[Fact]
public void RejectsInsufficient() {
    Assert.Null(Withdraw(100, 101));
}`,'C# — xUnit (trecho)')+'<p>Os trechos Java e C# são ilustrativos e não fazem parte da suíte Rust. Java usa long assinado e precisa validar valores negativos; Rust e C# usam inteiros sem sinal neste exemplo.</p><h2>Compare com evidências</h2><p>Implemente as mesmas regras, o mesmo processo de persistência e os mesmos contratos; use carga equivalente, build otimizado e hardware fixo. Meça throughput, p95/p99, CPU, memória, tamanho do artefato, tempo de startup e custo de manutenção. Não há um vencedor universal.</p><h2>Referências oficiais</h2><ul><li><a class="ref-link" href="https://doc.rust-lang.org/book/" target="_blank" rel="noopener">The Rust Programming Language</a></li><li><a class="ref-link" href="https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html" target="_blank" rel="noopener">Java 25: Virtual Threads</a></li><li><a class="ref-link" href="https://learn.microsoft.com/en-us/dotnet/core/introduction" target="_blank" rel="noopener">Introdução ao .NET</a></li></ul><div class="actions">'+button('primeiro-teste','Começar a estudar Rust →',true)+'</div></article>';
}
function renderProjects(){
  main.innerHTML='<article class="article"><p class="eyebrow">Código executável</p><h1>Projetos e laboratórios</h1><p class="lead">A página é estática; os testes são executados localmente com Cargo. Não há execução de Rust no navegador nem banco de dados do site.</p><h2>Preparar o ambiente</h2><p>Instale Rust estável seguindo a <a class="ref-link" href="https://rustup.rs/" target="_blank" rel="noopener">página do rustup</a>. Abra o repositório no terminal, na raiz do projeto.</p>'+command('rustc --version && cargo --version')+command('cargo test --manifest-path labs/Cargo.toml')+'<h2>Laboratórios independentes</h2><div class="project-card"><h3>Fundamentos e arquitetura</h3><p>Um crate de biblioteca com módulos temáticos, testes unitários e teste de integração. O caminho de cada fonte está no cabeçalho dos exemplos.</p>'+button('primeiro-teste','Ver primeiro laboratório')+'</div><div class="project-card"><h3>Async e API de pagamentos</h3><p>Projeto Axum/Tokio em pasta separada. As dependências são baixadas na primeira execução. A API simula idempotência em memória; não é um sistema financeiro real.</p>'+command('cargo test --manifest-path projects/payment-api/Cargo.toml')+command('cargo run --manifest-path projects/payment-api/Cargo.toml')+command('curl -X POST http://127.0.0.1:3000/payments -H \'Content-Type: application/json\' -d \'{"key":"demo","amount_cents":100}\'')+'<div class="actions">'+button('api-pagamentos','Ler capítulo da API')+'</div></div><h2>Próximos projetos propostos</h2><div class="project-card"><h3>CLI conciliador de transações</h3><p>Leia dados CSV, valide registros, some valores em centavos e produza um relatório. Comece por parsing testável, depois adicione I/O.</p></div><div class="project-card"><h3>Processador de eventos Kafka</h3><p>Consuma eventos utilizando um grupo, aplique idempotência com inbox e publique uma outbox. Teste duplicatas e falhas de infraestrutura.</p></div><div class="project-card"><h3>Benchmark comparativo</h3><p>Reimplemente o mesmo fluxo em Spring Boot e ASP.NET Core. Documente a carga, o ambiente e as métricas antes de comparar.</p></div><p class="callout"><strong>Escopo:</strong> os três projetos acima são desafios orientados, não aplicações implementadas.</p></article>';
}
function navigate(){
  active=getHash();
  const lesson=lessons.find(l=>l.slug===active);
  if(!lesson&&!['inicio','comparativo','projetos'].includes(active)){active='inicio';history.replaceState(null,'','#inicio')}
  if(lesson){renderLesson(lesson);document.title=lesson.title+' · Rust Engineering Lab'}
  else if(active==='comparativo'){renderComparison();document.title='Rust × Java × .NET · Rust Engineering Lab'}
  else if(active==='projetos'){renderProjects();document.title='Projetos · Rust Engineering Lab'}
  else{renderHome();document.title='Rust Engineering Lab — Aprenda Rust com testes'}
  renderNav();
  closeMenu();
  if(dialog.open)dialog.close();
  window.scrollTo(0,0);
}
function closeMenu(){document.getElementById('sidebar').classList.remove('open');document.getElementById('backdrop').hidden=true;document.getElementById('menu-toggle').setAttribute('aria-expanded','false')}
document.getElementById('menu-toggle').addEventListener('click',()=>{const opened=document.getElementById('sidebar').classList.toggle('open');document.getElementById('backdrop').hidden=!opened;document.getElementById('menu-toggle').setAttribute('aria-expanded',String(opened))});
document.getElementById('backdrop').addEventListener('click',closeMenu);
function openSearch(){if(!dialog.open)dialog.showModal();search.value='';renderSearch();search.focus()}
document.getElementById('search-toggle').addEventListener('click',openSearch);
function renderSearch(){
  const q=normalize(search.value.trim());
  const matches=lessons.filter(l=>!q||normalize([l.title,l.group,l.concept,l.goal,l.exercise,l.java,l.dotnet].join(' ')).includes(q));
  document.getElementById('search-results').innerHTML=matches.length?matches.map(l=>'<a class="search-result" href="#'+l.slug+'">'+escapeHtml(l.title)+'<small>'+escapeHtml(l.group)+'</small></a>').join(''):'<p>Nenhum capítulo encontrado.</p>';
}
search.addEventListener('input',renderSearch);
document.getElementById('search-results').addEventListener('click',e=>{if(e.target.closest('a'))dialog.close()});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)&&!dialog.open){e.preventDefault();openSearch()}if(e.key==='Escape')closeMenu()});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy-id]');if(!b)return;const val=document.getElementById(b.dataset.copyId)?.textContent??'';try{await navigator.clipboard.writeText(val);b.textContent='Copiado!';setTimeout(()=>b.textContent='Copiar',1500)}catch{b.textContent='Selecione o código';}});
fetch('/lessons.json').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(data=>{
  lessons=data;groups=[...new Set(lessons.map(l=>l.group))].map(name=>({name,lessons:lessons.filter(l=>l.group===name)}));
  const saved=storage.get('rustlab-progress-v1',[]);
  completed=new Set((Array.isArray(saved)?saved:[]).filter(s=>lessons.some(l=>l.slug===s)));
  navigate();window.addEventListener('hashchange',navigate);
}).catch(()=>{main.innerHTML='<h1>Não foi possível carregar o conteúdo</h1><p>Verifique se o site foi construído com npm run build e servido a partir de dist.</p>'});
