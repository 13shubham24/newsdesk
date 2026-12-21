// NewsDesk public website. Add your Supabase project URL and anon key below.
const SUPABASE_URL = "https://zdgrxwkjzogcqtfbpzap.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_TmCUKx_Kt83j0jhEbKmyUg_tytrfreI";
const hasSupabaseConfig = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
const db = hasSupabaseConfig && window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const copy = {
  en: {latest:"Latest stories", search:"Search stories...", read:"READ STORY", empty:"No stories found. Try another search or category.", loading:"Loading the latest stories", categories:"All stories"},
  hi: {latest:"ताज़ा खबरें", search:"खबरें खोजें...", read:"पूरी खबर पढ़ें", empty:"कोई खबर नहीं मिली।", loading:"ताज़ा खबरें लोड हो रही हैं", categories:"सभी खबरें"},
  pa: {latest:"ਤਾਜ਼ਾ ਖ਼ਬਰਾਂ", search:"ਖ਼ਬਰਾਂ ਖੋਜੋ...", read:"ਪੂਰੀ ਖ਼ਬਰ ਪੜ੍ਹੋ", empty:"ਕੋਈ ਖ਼ਬਰ ਨਹੀਂ ਮਿਲੀ।", loading:"ਤਾਜ਼ਾ ਖ਼ਬਰਾਂ ਲੋਡ ਹੋ ਰਹੀਆਂ ਹਨ", categories:"ਸਾਰੀਆਂ ਖ਼ਬਰਾਂ"}
};
let allStories = [], activeCategory = "All", activeLanguage = "en";
const $ = (id) => document.getElementById(id);
const escapeHtml = (value="") => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function formatDate(value){if(!value)return "";return new Date(value).toLocaleDateString(activeLanguage==="hi"?"hi-IN":activeLanguage==="pa"?"pa-IN":"en-IN",{day:"numeric",month:"short",year:"numeric"});}
function sampleStories(){
  const samples = [
    ["India","A closer look at the stories shaping India today","A concise briefing on the latest developments, public policy and issues that matter to communities.","India"],
    ["World","Understanding the global headlines","A look at important international developments and the context behind the headlines.","World"],
    ["Business","Business and markets: what readers should know","Updates and explainers on the economy, companies, markets and personal finance.","Business"],
    ["Technology","The technology ideas changing everyday life","Explore digital trends, innovation and the technology shaping tomorrow.","Technology"],
    ["Sports","The latest from the world of sport","Follow the competitions, teams and sporting stories people are talking about.","Sports"],
    ["Lifestyle","Ideas for a more informed everyday life","Useful stories on culture, wellbeing, travel and the things that shape daily living.","Lifestyle"]
  ];
  return samples.map((s,i)=>({id:"sample-"+i,category:s[0],title:s[1],excerpt:s[2],language:"en",image_url:"",created_at:new Date(Date.now()-i*86400000).toISOString(),content:s[2]+"\n\nThis is sample placeholder content. Connect your database and publish verified reporting from the admin dashboard.",status:"published"}));
}
async function loadStories(){
  if(!db){allStories=sampleStories();renderStories();$("ticker-text").textContent="Preview mode — connect Supabase and publish your first story.";return;}
  try{
    const {data,error}=await db.from("articles").select("id,title,excerpt,content,category,language,image_url,created_at,status").eq("status","published").order("created_at",{ascending:false}).limit(60);
    if(error)throw error;allStories=data||[];renderStories();
    $("ticker-text").textContent=allStories[0]?.title||"Welcome to NewsDesk. Check back for the latest updates.";
  }catch(err){console.error(err);allStories=[];renderStories();$("ticker-text").textContent="We couldn't load stories. Please try again later.";}
}
function renderStories(){
  const t=copy[activeLanguage], q=$("search-input").value.trim().toLowerCase();
  $("stories-grid").innerHTML="";
  const visible=allStories.filter(s=>(s.language===activeLanguage || s.id?.startsWith("sample-"))&&(activeCategory==="All"||s.category===activeCategory)&&(!q||[s.title,s.excerpt,s.category].join(" ").toLowerCase().includes(q)));
  $("empty-state").hidden=visible.length!==0;
  $("story-count").textContent=`${visible.length} ${activeLanguage==="hi"?"खबरें":activeLanguage==="pa"?"ਖ਼ਬਰਾਂ":"stories"}`;
  visible.forEach(s=>{
    const card=document.createElement("article");card.className="story-card";card.tabIndex=0;
    const image=s.image_url?`<img src="${escapeHtml(s.image_url)}" alt="" loading="lazy" onerror="this.parentElement.innerHTML='<div class=&quot;image-placeholder&quot;>NEWSDESK</div>'">`:`<div class="image-placeholder">NEWSDESK</div>`;
    card.innerHTML=`<div class="story-image">${image}</div><div class="story-body"><div class="story-meta"><span class="story-category">${escapeHtml(s.category||"News")}</span><span>•</span><span>${formatDate(s.created_at)}</span></div><h3>${escapeHtml(s.title)}</h3><p>${escapeHtml(s.excerpt||"")}</p><span class="read-more">${t.read} ↗</span></div>`;
    card.addEventListener("click",()=>openArticle(s));card.addEventListener("keydown",e=>{if(e.key==="Enter")openArticle(s)});$("stories-grid").appendChild(card);
  });
}
function openArticle(s){
  $("article-detail").innerHTML=`<div class="article-content">${s.image_url?`<img class="article-cover" src="${escapeHtml(s.image_url)}" alt="">`:""}<div class="story-meta"><span class="story-category">${escapeHtml(s.category||"News")}</span><span>•</span><span>${formatDate(s.created_at)}</span></div><h1>${escapeHtml(s.title)}</h1><p class="article-excerpt">${escapeHtml(s.excerpt||"")}</p><div class="article-text">${escapeHtml(s.content||"")}</div></div>`;
  $("article-dialog").showModal();
}
$("language-select").addEventListener("change",e=>{activeLanguage=e.target.value;document.documentElement.lang=activeLanguage;const c=copy[activeLanguage];$("search-input").placeholder=c.search;$("stories-grid").innerHTML=`<div class="loading-state">${c.loading}…</div>`;loadStories();});
$("search-input").addEventListener("input",renderStories);
$("category-filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeCategory=b.dataset.filter;document.querySelectorAll(".filter-chip").forEach(x=>x.classList.toggle("selected",x===b));renderStories();});
document.querySelectorAll("#main-nav [data-category]").forEach(a=>a.addEventListener("click",()=>{activeCategory=a.dataset.category;document.querySelectorAll(".filter-chip").forEach(x=>x.classList.toggle("selected",x.dataset.filter===activeCategory));renderStories();document.querySelector("#main-nav").classList.remove("open");}));
$("menu-toggle").addEventListener("click",()=> $("main-nav").classList.toggle("open"));
$("dialog-close").addEventListener("click",()=> $("article-dialog").close());
$("article-dialog").addEventListener("click",e=>{if(e.target===$("article-dialog"))$("article-dialog").close();});
$("today-label").textContent=new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
$("year").textContent=new Date().getFullYear();
loadStories();
