(() => {
    "use strict";

    const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---- Año en el pie ---- */
    const anio = document.getElementById("anio");
    if (anio) anio.textContent = new Date().getFullYear();

    /* ---- Respaldo si la foto no carga ---- */
    const foto = document.getElementById("foto");
    const marco = document.getElementById("marco");
    const fotoFallida = () => {
        if (!foto || !marco) return;
        foto.remove();
        marco.classList.add("sin-foto");
    };
    if (foto) {
        foto.addEventListener("error", fotoFallida);
        if (foto.complete && foto.naturalWidth === 0) fotoFallida();
    }

    /* ---- Header con fondo al hacer scroll ---- */
    const header = document.getElementById("header");
    const alScroll = () => {
        if (header) header.classList.toggle("scrolled", window.scrollY > 20);
    };
    alScroll();
    window.addEventListener("scroll", alScroll, { passive: true });

    /* ---- Menú móvil ---- */
    const burger = document.getElementById("burger");
    const nav = document.getElementById("nav");

    const cerrarMenu = () => {
        if (!burger || !nav) return;
        nav.classList.remove("abierto");
        burger.setAttribute("aria-expanded", "false");
    };

    if (burger && nav) {
        burger.addEventListener("click", () => {
            const abierto = nav.classList.toggle("abierto");
            burger.setAttribute("aria-expanded", String(abierto));
        });
        nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", cerrarMenu));
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") cerrarMenu();
        });
    }

    /* ---- Enlace activo según la sección visible ---- */
    const enlaces = document.querySelectorAll("[data-sec]");

    const marcarActivo = (id) => {
        enlaces.forEach((enlace) => {
            const activo = enlace.dataset.sec === id;
            enlace.classList.toggle("active", activo);
            if (activo) enlace.setAttribute("aria-current", "true");
            else enlace.removeAttribute("aria-current");
        });
    };

    if ("IntersectionObserver" in window && enlaces.length) {
        const obsNav = new IntersectionObserver((entradas) => {
            entradas.forEach((entrada) => {
                if (entrada.isIntersecting) marcarActivo(entrada.target.id);
            });
        }, { rootMargin: "-40% 0px -55% 0px" });

        enlaces.forEach((enlace) => {
            const sec = document.getElementById(enlace.dataset.sec);
            if (sec) obsNav.observe(sec);
        });
    }

    // Al llegar al final de la página, la sección corta de contacto no alcanza
    // la franja del observador: se marca manualmente.
    window.addEventListener("scroll", () => {
        const alFinal = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 6;
        if (alFinal) marcarActivo("contacto");
    }, { passive: true });

    /* ---- Aparición al hacer scroll ---- */
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !reducirMovimiento) {
        const obsReveal = new IntersectionObserver((entradas, obs) => {
            entradas.forEach((entrada) => {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add("in");
                    obs.unobserve(entrada.target);
                }
            });
        }, { threshold: 0.12 });
        reveals.forEach((el) => obsReveal.observe(el));
    } else {
        reveals.forEach((el) => el.classList.add("in"));
    }

    /* ---- Máquina de escribir ---- */
    const typed = document.getElementById("typed");
    const frases = [
        "java --spring-boot --api-rest",
        "ng serve --angular",
        "psql -d barberclub",
        "nmap -sV objetivo.local   # laboratorio",
        "whoami → fernando"
    ];

    if (typed) {
        if (reducirMovimiento) {
            typed.textContent = frases[0];
        } else {
            let fraseIdx = 0;
            let charIdx = 0;
            let borrando = false;

            const escribir = () => {
                const frase = frases[fraseIdx];
                typed.textContent = frase.slice(0, charIdx);

                let espera = borrando ? 28 : 65;

                if (!borrando && charIdx === frase.length) {
                    borrando = true;
                    espera = 1600;
                } else if (borrando && charIdx === 0) {
                    borrando = false;
                    fraseIdx = (fraseIdx + 1) % frases.length;
                    espera = 350;
                } else {
                    charIdx += borrando ? -1 : 1;
                }
                setTimeout(escribir, espera);
            };
            escribir();
        }
    }

    /* ---- Copiar correo ---- */
    const botonCopiar = document.getElementById("copiar");
    const toast = document.getElementById("toast");

    const avisar = (mensaje) => {
        if (!toast) return;
        toast.textContent = mensaje;
        setTimeout(() => { toast.textContent = ""; }, 2800);
    };

    if (botonCopiar) {
        botonCopiar.addEventListener("click", async () => {
            const correo = botonCopiar.dataset.email || "";
            try {
                await navigator.clipboard.writeText(correo);
                avisar("> Correo copiado: " + correo);
            } catch (e) {
                // Respaldo para navegadores sin Clipboard API
                const temp = document.createElement("textarea");
                temp.value = correo;
                temp.setAttribute("readonly", "");
                temp.style.position = "fixed";
                temp.style.opacity = "0";
                document.body.appendChild(temp);
                temp.select();
                try {
                    document.execCommand("copy");
                    avisar("> Correo copiado: " + correo);
                } catch (err) {
                    avisar("> No se pudo copiar. Correo: " + correo);
                }
                document.body.removeChild(temp);
            }
        });
    }
})();