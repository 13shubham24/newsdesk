// NewsDesk admin. Use the same Supabase URL and anon key as app.js.
const SUPABASE_URL = "https://zdgrxwkjzogcqtfbpzap.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_TmCUKx_Kt83j0jhEbKmyUg_tytrfreI";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
const db = configured && window.supabase ? window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY) : null;
const $ = id => document.getElementById(id);
let currentUser = null, cachedArticles = [];
const escapeHtml = (v="") => String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function message(id,text,isError=true){$(id).textContent=text;$(id).style.color=isError?"#a34a32":"#4e803b";}
function showLogin(){ $("login-panel").hidden=false;$("dashboard").hidden=true; }
function showDashboard(){ $("login-panel").hidden=true;$("dashboard").hidden=false; }
async function checkSession(){
  if(!db){$("setup-warning").hidden=false;showLogin();return;}
  const {data:{session}}=await db.auth.getSession();
  if(!session){showLogin();return;}
  currentUser=session.user;
  const {data:admin,error}=await db.from("admin_users").select("user_id").eq("user_id",currentUser.id).maybeSingle();
  if(error||!admin){await db.auth.signOut();showLogin();message("login-message","This account is not authorised as a NewsDesk administrator.");return;}
  showDashboard();loadAdminArticles();
}
$("login-form").addEventListener("submit",async e=>{
  e.preventDefault();if(!db)return;
  message("login-message","Signing in…",false);
  const {error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
  if(error){message("login-message",error.message);return;}
  await checkSession();
});
$("logout-button").addEventListener("click",async()=>{await db.auth.signOut();currentUser=null;showLogin();});
function resetForm(){ $("article-form").reset();$("article-id").value="";$("editor-heading").textContent="Write a story";$("save-button").innerHTML='Save story <span>↗</span>';message("editor-message","",false);}
$("reset-button").addEventListener("click",resetForm);
async function loadAdminArticles(){
  const {data,error}=await db.from("articles").select("*").order("created_at",{ascending:false}).limit(100);
  if(error){$("admin-articles").textContent=error.message;return;}
  cachedArticles=data||[];$("article-total").textContent=cachedArticles.length;$("admin-articles").innerHTML="";
  if(!cachedArticles.length){$("admin-articles").innerHTML='<p class="muted">No stories yet. Write your first story.</p>';return;}
  cachedArticles.forEach(a=>{
    const item=document.createElement("div");item.className="admin-article";
    item.innerHTML=`<h3>${escapeHtml(a.title)}</h3><div class="admin-article-meta">${escapeHtml(a.language)} · ${escapeHtml(a.category)} · ${escapeHtml(a.status)}</div><div class="admin-article-actions"><button data-edit="${a.id}">Edit</button><button class="delete" data-delete="${a.id}">Delete</button></div>`;
    $("admin-articles").appendChild(item);
  });
}
$("admin-articles").addEventListener("click",async e=>{
  const edit=e.target.dataset.edit, del=e.target.dataset.delete;
  if(edit){const a=cachedArticles.find(x=>String(x.id)===edit);if(!a)return;
    $("article-id").value=a.id;$("title").value=a.title;$("language").value=a.language;$("category").value=a.category;$("excerpt").value=a.excerpt||"";$("image-url").value=a.image_url||"";$("content").value=a.content;$("status").value=a.status;$("editor-heading").textContent="Edit story";$("save-button").innerHTML='Update story <span>↗</span>';window.scrollTo({top:0,behavior:"smooth"});
  }
  if(del&&confirm("Delete this story permanently?")){const {error}=await db.from("articles").delete().eq("id",del);if(error)message("editor-message",error.message);else{message("editor-message","Story deleted.",false);loadAdminArticles();}}
});

$("article-form").addEventListener("submit", async e => {
  e.preventDefault();
  if (!db || !currentUser) return;

  const id = $("article-id").value;
  const file = $("image-file").files[0];

  const payload = {
    title: $("title").value.trim(),
    language: $("language").value,
    category: $("category").value,
    excerpt: $("excerpt").value.trim(),
    image_url: $("image-url").value.trim() || null,
    content: $("content").value.trim(),
    status: $("status").value,
    updated_at: new Date().toISOString()
  };

  if (!payload.title || !payload.content) {
    message("editor-message", "Headline and full article are required.");
    return;
  }

  $("save-button").disabled = true;
  message("editor-message", "Saving…", false);

  try {
    // Upload selected image to Supabase Storage
    if (file) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const filePath = `${currentUser.id}/${Date.now()}-${safeName}`;

      const upload = await db.storage
        .from("news-images")
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false
        });

      if (upload.error) throw upload.error;

      const { data } = db.storage
        .from("news-images")
        .getPublicUrl(upload.data.path);

      payload.image_url = data.publicUrl;
    }

    const result = id
      ? await db.from("articles").update(payload).eq("id", id)
      : await db.from("articles").insert({
          ...payload,
          author_id: currentUser.id
        });

    if (result.error) throw result.error;

    message(
      "editor-message",
      payload.status === "published"
        ? "Story published successfully."
        : "Draft saved successfully.",
      false
    );

    resetForm();
    loadAdminArticles();

  } catch (error) {
    message("editor-message", error.message || "Image upload failed.");
  } finally {
    $("save-button").disabled = false;
  }
});

checkSession();
