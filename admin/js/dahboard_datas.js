import { request } from "../../public/js/repositories/request.js";
import { mostrarToast } from "./utils/toast.js";
import { logoutAdmin } from "../../db/auth.js";
import { supabase } from "../../db/supabase.js";

let perfil = null;
let listaGlobal = {};

const cargarUI = {
  async cargarUsuario() {
    if (perfil) {
      return perfil;
    }

    perfil = await request.obtenerPerfil();
    console.log("Perfil cargado:", perfil);
    return perfil;
  },

  async cargarTotal_Resumen() {
    const resultado = await request.cargarResumen();
    return resultado;
  },

  async enMemoriaDatos() {
    const listProductos = await request.cargarListaProductos();
    const listCategorias = await request.cargarListaCategorias();

    const lista = {
      listaProductos: listProductos,
      listCategorias: listCategorias,
    };

    return lista;
  },
};

function obtenerInicial(nombre) {
  return nombre?.trim().charAt(0).toUpperCase() || "?";
}

function obtenerColorAvatar(nombre) {
  const colores = [
    "#0284c7", // Azul tecnológico
    "#7c3aed", // Morado
    "#db2777", // Rosa
    "#dc2626", // Rojo
    "#ea580c", // Naranja
    "#16a34a", // Verde
    "#0891b2", // Cyan
    "#4f46e5", // Índigo
  ];

  let hash = 0;

  for (const caracter of nombre) {
    hash = caracter.charCodeAt(0) + ((hash << 5) - hash);
  }

  return colores[Math.abs(hash) % colores.length];
}

function obtenerColorTexto(color) {
  const hex = color.replace("#", "");

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  const luminosidad = (r * 299 + g * 587 + b * 114) / 1000;

  return luminosidad > 150 ? "#1f2937" : "#ffffff";
}

function configurarAvatar(nombre) {
  const avatar = document.getElementById("avatar");
  const inicial = document.querySelector(".inicial_nombre");

  if (!avatar || !inicial) {
    return;
  }

  const colorFondo = obtenerColorAvatar(nombre);
  const colorTexto = obtenerColorTexto(colorFondo);

  inicial.textContent = obtenerInicial(nombre);

  avatar.style.backgroundColor = colorFondo;
  inicial.style.color = colorTexto;
}

function configurarFotoPerfil(datosUsuario) {
  const rutaGuardada = String(datosUsuario?.url_img || "").trim();
  const fotoGoogle = supabase.auth.getSession().then(({ data }) => {
    const metadata = data?.session?.user?.user_metadata || {};
    return metadata.avatar_url || metadata.picture || "";
  });

  fotoGoogle.then((urlGoogle) => {
    let url = rutaGuardada;
    if (url && !/^https?:\/\//i.test(url)) {
      url = supabase.storage.from("usuarios").getPublicUrl(url).data.publicUrl;
    }
    // La imagen subida en el perfil prevalece; Google cubre el perfil si no hay una manual.
    url ||= urlGoogle;

    const imagenPerfil = document.querySelector(".circuloIconPerfil img");
    if (imagenPerfil && url) imagenPerfil.src = url;

    const avatar = document.getElementById("avatar");
    const inicial = avatar?.querySelector(".inicial_nombre");
    if (avatar && url) {
      const imagen = document.createElement("img");
      imagen.src = url;
      imagen.alt = "Foto de perfil";
      imagen.onerror = () => imagen.remove();
      avatar.replaceChildren(imagen);
    } else if (inicial) {
      inicial.textContent = obtenerInicial(datosUsuario?.nombre);
    }
  });
}

const btnsAbrirCerrarSesion = document.querySelectorAll(".cerrarSesion");
const btnCancelarCierreSesion = document.getElementById("cacelarCierreSesion");
const comfirCerrarSesion = document.getElementById("btnCerrarSesion");
const modalCerrarSesion = document.querySelector(".modalCerrarSesion");

btnsAbrirCerrarSesion.forEach((btn) => {
  btn.addEventListener("click", () => {
    modalCerrarSesion.classList.add("mostrar");
  });
});

btnCancelarCierreSesion.addEventListener("click", () => {
  modalCerrarSesion.classList.remove("mostrar");
});

comfirCerrarSesion.addEventListener("click", () => {
  logoutAdmin();
});

document.addEventListener("DOMContentLoaded", async () => {
  try {
    listaGlobal = await cargarUI.enMemoriaDatos();

    const datos_usuario = await cargarUI.cargarUsuario();
    const datos_resumen = await cargarUI.cargarTotal_Resumen();

    const totalProductos = datos_resumen.total_product;
    const totalInventario = datos_resumen.total_inventario;
    const totalUsuarios = datos_resumen.total_usuarios;

    if (!datos_usuario || !datos_resumen) {
      return;
    }

    const nombreUsuario = document.querySelectorAll(".nombre_usuario");
    const correo_user_perfil = document.querySelector(".correo_user_perfil");
    const rol_usuario = document.querySelector(".rol_user");
    const totalProduct = document.getElementById("total_productos");
    const totalInven = document.getElementById("total_inventario");
    const totalUsua = document.getElementById("total_usuarios");

    if (nombreUsuario) {
      nombreUsuario.forEach((nombre) => {
        nombre.textContent = datos_usuario.nombre;
      });
    }
    if (correo_user_perfil) {
      correo_user_perfil.textContent = datos_usuario.correo;
    }
    if (rol_usuario) {
      rol_usuario.textContent =
        datos_usuario.rol.charAt(0).toUpperCase() + datos_usuario.rol.slice(1);
    }

    if (totalProduct) {
      totalProduct.textContent = totalProductos;
    }

    if (totalInven) {
      totalInven.textContent = totalInventario;
    }

    if (totalUsua) {
      totalUsua.textContent = totalUsuarios;
    }

    configurarAvatar(datos_usuario.nombre);
    configurarFotoPerfil(datos_usuario);
  } catch (error) {
    mostrarToast(
      "Error al obtener datos",
      "Ocurrio un error al obtner los datos en la DB.",
      "error",
      5000,
    );
  }
});

export { cargarUI };
