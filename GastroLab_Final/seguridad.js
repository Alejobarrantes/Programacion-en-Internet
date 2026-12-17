// Una única función para verificar sesión y aplicar permisos a todas las páginas.
import { supabase } from "./supabase.js";

export const ROLES = ["Creador", "Administrador"];
export const visitante = { nombre: "Visitante", rol: "Visitante", auth_id: null };
export const puedePublicar = perfil => ROLES.includes(perfil?.rol);
export const puedeEliminar = (perfil, propietario) =>
  perfil?.rol === "Administrador" ||
  (perfil?.rol === "Creador" && perfil.auth_id === propietario);

export const escapar = valor => String(valor ?? "").replace(/[&<>"']/g,
  c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]);

export async function obtenerPerfil() {
  const { data: { session }, error: errorSesion } = await supabase.auth.getSession();
  if (errorSesion) throw errorSesion;
  if (!session) return visitante;
  const { data: { user }, error: errorUsuario } = await supabase.auth.getUser();
  if (errorUsuario) throw errorUsuario;
  if (!user) return visitante;

  // Crea el perfil como Creador si todavía no existe (función SQL protegida).
  const { error: errorPerfil } = await supabase.rpc("gastrolab_asegurar_perfil");
  if (errorPerfil) throw errorPerfil;
  const { data, error } = await supabase.from("usuarios")
    .select("auth_id,nombre,rol,activo").eq("auth_id", user.id).single();
  if (error) throw error;
  return data.activo && ROLES.includes(data.rol) ? data : visitante;
}

export async function avisar(titulo, texto, icono = "info") {
  if (window.Swal) return Swal.fire(titulo, texto, icono);
  alert(titulo + "\n" + texto);
}

export async function cerrarSesion() {
  const { data: { session }, error: errorSesion } = await supabase.auth.getSession();
  const { error } = errorSesion ? { error: errorSesion } : session ? await supabase.auth.signOut() : { error: null };
  if (error) {
    await avisar("No se pudo cerrar sesión", error.message, "error");
    return false;
  }
  localStorage.removeItem("gastrolab_usuario");
  return true;
}

function configurarMenu(perfil) {
  const menu = document.querySelector(".nav-list");
  if (!menu) return;
  menu.querySelectorAll("[data-sesion]").forEach(e => e.remove());
  for (const enlace of menu.querySelectorAll('a[href="crear_receta.html"], a[href="recetas_favoritas.html"]')) {
    enlace.closest("li").hidden = !puedePublicar(perfil);
  }
  const li = document.createElement("li");
  li.className = "menu-item";
  li.dataset.sesion = "";
  const a = document.createElement("a");
  if (puedePublicar(perfil)) {
    a.href = "#";
    a.textContent = perfil.nombre + " (" + perfil.rol + ") · Cerrar sesión";
    a.addEventListener("click", async e => {
      e.preventDefault();
      if (await cerrarSesion()) location.replace("index.html");
    });
  } else {
    a.href = "registro.html";
    a.textContent = "Iniciar sesión / Registrarse";
  }
  li.appendChild(a);
  menu.appendChild(li);
}

export async function iniciarPagina(rolesPermitidos = null) {
  let perfil = visitante;
  try { perfil = await obtenerPerfil(); }
  catch (error) {
    console.error(error);
    await avisar("No se pudo verificar el perfil", error.message || "Revisa Supabase y SQL.", "warning");
  }
  configurarMenu(perfil);
  if (rolesPermitidos && !rolesPermitidos.includes(perfil.rol)) {
    document.querySelector("main")?.setAttribute("hidden", "");
    await avisar("Acceso restringido", "Necesitas iniciar sesión con un perfil autorizado.", "warning");
    location.replace("registro.html");
    return null;
  }
  document.querySelector("main[data-protegido]")?.removeAttribute("hidden");
  return perfil;
}

// Favoritas locales por UUID de la cuenta, no una sola lista para todos.
// Solo información pública (IDs de recetas); no es una tabla de Supabase.
const claveFavoritas = perfil => "gastrolab_favoritas_" + perfil.auth_id;
export function leerFavoritas(perfil) {
  if (!puedePublicar(perfil)) return [];
  try {
    const ids = JSON.parse(localStorage.getItem(claveFavoritas(perfil)) || "[]");
    return Array.isArray(ids) ? ids.filter(id => Number.isSafeInteger(id) && id > 0) : [];
  } catch { return []; }
}
export function guardarFavoritas(perfil, ids) {
  if (!puedePublicar(perfil)) return;
  localStorage.setItem(claveFavoritas(perfil), JSON.stringify([...new Set(ids)]));
}

export const codigoReceta = r => {
  const identificador = r.receta_identificadores;
  return (Array.isArray(identificador) ? identificador[0]?.codigo : identificador?.codigo) || "Sin asignar";
};
export const pasosReceta = r => [...(r.receta_instrucciones || [])].sort((a,b) => a.numero_paso-b.numero_paso);
