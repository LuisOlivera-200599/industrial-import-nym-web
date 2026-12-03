window.configureNinPassword = async function () {
  const requested = window.ninPasswordRecovery || new URLSearchParams(location.search).get("configurar") === "1";
  if (!requested) return false;
  const form = document.getElementById("admin-login-form");
  const { data, error } = await window.nymSupabase.auth.getUser();
  if (error || !data.user) {
    const note = document.createElement("p");
    note.textContent = "Para configurar tu contraseña, escribe tu correo y pulsa Crear o recuperar mi contraseña. Abre el enlace más reciente que recibas.";
    form.before(note);
    return false;
  }
  const { data: companies, error: membershipError } = await window.nymSupabase.schema("public").rpc("lyf_mis_empresas");
  if (membershipError || !companies?.some(c => c.empresa_id === "5378cc9f-a762-4368-a4c6-c91ed01e6379")) {
    form.replaceChildren();
    const note = document.createElement("p"); note.textContent = "Esta sesión no tiene acceso a NIN. Entra con tu cuenta de NIN."; form.append(note);
    const logout = document.createElement("button"); logout.type="button";logout.textContent="Cambiar de cuenta";
    logout.addEventListener("click",async()=>{await window.nymSupabase.auth.signOut({scope:"local"});location.href="admin-login.html";});form.append(logout);
    return true;
  }
  form.innerHTML = '<h2>Configurar mi contraseña</h2><p id="password-account"></p><label for="new-password">Nueva contraseña</label><input id="new-password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required style="width:100%;padding:12px;margin:8px 0"><label for="confirm-password">Repetir contraseña</label><input id="confirm-password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required style="width:100%;padding:12px;margin:8px 0"><p>Usa al menos 12 caracteres. Elige una contraseña diferente para cada persona.</p><p id="password-result" role="status"></p><button class="btn btn-primary login-btn" type="submit">Guardar mi contraseña</button>';
  history.replaceState(null, '', 'admin-login.html?configurar=1');
  document.getElementById("password-account").textContent = "Cuenta: " + data.user.email;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const first=document.getElementById("new-password"),second=document.getElementById("confirm-password"),result=document.getElementById("password-result"),button=form.querySelector('button[type="submit"]');
    if(first.value!==second.value){result.textContent="Las contraseñas no coinciden.";return;}
    if(first.value.length<12){result.textContent="Usa al menos 12 caracteres.";return;}
    button.disabled=true;
    try {
      const {error:updateError}=await window.nymSupabase.auth.updateUser({password:first.value});
      if(updateError){result.textContent=updateError.code==='same_password'?'Elige una contraseña distinta de la actual.':'No se pudo guardar. Comprueba los requisitos o solicita un enlace nuevo e inténtalo otra vez.';return;}
      first.value='';second.value='';first.disabled=true;second.disabled=true;
      result.textContent="Contraseña guardada. Ya puedes entrar con tu correo y contraseña.";
      button.hidden=true;
      const done=document.createElement('button');done.type='button';done.className=button.className;done.textContent='Ir a iniciar sesión';
      done.addEventListener('click',async()=>{await window.nymSupabase.auth.signOut({scope:'local'});location.href='admin-login.html';});form.append(done);
    } catch {result.textContent='No se pudo conectar. Inténtalo de nuevo.';} finally {button.disabled=false;}
  });
  return true;
};
