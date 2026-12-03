const lyf = supabase.createClient(window.LYF_URL, window.LYF_PUBLIC_KEY);
const ninId = "5378cc9f-a762-4368-a4c6-c91ed01e6379";
const message = document.getElementById("mensaje");
let refreshVersion = 0;
function element(tag, text) { const node = document.createElement(tag); node.textContent = text; return node; }
async function refreshAccess() {
  const version = ++refreshVersion;
  document.getElementById("interno").replaceChildren();
  const { data: { session } } = await lyf.auth.getSession();
  if (version !== refreshVersion) return;
  document.getElementById("login").hidden = !!session;
  document.getElementById("salir").hidden = !session;
  if (!session) { message.textContent = "Ingresa para consultar los datos internos de tu empresa."; return; }
  const { data: memberships, error } = await lyf.rpc("lyf_mis_empresas");
  if (version !== refreshVersion) return;
  if (error) { message.textContent = "No se pudo verificar tu membresía."; return; }
  const membership = memberships.find(item => item.empresa_id === ninId);
  if (!membership) { message.textContent = "Sin acceso a los datos internos de NIN."; return; }
  const { data: products, error: productsError } = await lyf.rpc("lyf_nin_products");
  if (version !== refreshVersion) return;
  if (productsError) { message.textContent = "No se pudieron consultar los datos internos."; return; }
  message.textContent = "NIN · " + membership.rol + " · " + products.length + " productos de muestra";
  const table = document.createElement("table");
  const header = document.createElement("tr"); header.append(element("th","Producto"),element("th","Existencias internas")); table.append(header);
  for (const product of products) {
    const row = document.createElement("tr");
    row.append(element("td",product.name),element("td",product.stock_quantity ?? "Sin registrar")); table.append(row);
  }
  document.getElementById("interno").replaceChildren(table);
}
document.getElementById("login").addEventListener("submit",async event => {
  event.preventDefault();
  const { error } = await lyf.auth.signInWithOtp({email:document.getElementById("email").value.trim(),options:{shouldCreateUser:false,emailRedirectTo:location.origin+location.pathname}});
  message.textContent = error ? "No se pudo enviar el enlace de acceso. Inténtalo de nuevo." : "Revisa tu correo para abrir el enlace de acceso.";
});
document.getElementById("salir").addEventListener("click",async()=>{await lyf.auth.signOut();await refreshAccess();});
lyf.auth.onAuthStateChange(()=>setTimeout(refreshAccess,0));
lyf.rpc("lyf_catalogo_publico").then(({data,error})=>{
  if(error) { document.getElementById("catalogo").textContent="No se pudo cargar la muestra."; return; }
  for(const product of data) {
    const card=document.createElement("article");const img=document.createElement("img");
    img.src=product.image_url;img.alt=product.name;card.append(img,element("h3",product.name),element("p",product.brand));
    document.getElementById("catalogo").append(card);
  }
});
refreshAccess();
