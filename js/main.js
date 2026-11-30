// Lógica interactiva para Carrito, Filtros, Contacto y Panel Admin

const ADMIN_CLAVE = 'admin123'; // Cambia aquí tu contraseña de acceso
let carrito = JSON.parse(localStorage.getItem('pixelverse_carrito')) || [];
let juegosExtra = JSON.parse(localStorage.getItem('pixelverse_juegos_admin')) || [];

const contadorCarrito = document.getElementById('contador-carrito');
const listaCarrito = document.getElementById('lista-carrito');
const totalCarrito = document.getElementById('total-carrito');
const btnVaciar = document.getElementById('btn-vaciar');
const btnCarritoNav = document.querySelector('[data-bs-target="#modalCarrito"]');
const contenedorProductos = document.getElementById('contenedor-productos');

// ==========================================
// 1. NOTIFICACIÓN FLOTANTE (TOAST) Y COMPRA
// ==========================================
const toastWrapper = document.createElement('div');
toastWrapper.className = 'toast-container position-fixed bottom-0 end-0 p-3';
toastWrapper.style.zIndex = '1080';
toastWrapper.innerHTML = `
    <div id="toastCarrito" class="toast align-items-center text-white border-0 shadow-lg" role="alert" aria-live="assertive" aria-atomic="true"
         style="background-color: #181818; border-left: 4px solid #20e070 !important; border-radius: 10px;">
        <div class="d-flex align-items-center p-2">
            <div class="toast-body d-flex align-items-center gap-2">
                <i class="bi bi-check-circle-fill fs-5" style="color: #20e070;"></i>
                <div>
                    <strong class="d-block" style="font-size: 0.9rem;">¡Agregado al carrito!</strong>
                    <span id="toast-juego-nombre" class="text-white-50" style="font-size: 0.82rem;"></span>
                </div>
            </div>
            <button type="button" id="btn-toast-ver" class="btn btn-sm fw-bold ms-auto me-2"
                    style="background-color: #107c41; color: #fff; white-space: nowrap;">
                Ver carrito
            </button>
            <button type="button" class="btn-close btn-close-white me-1" data-bs-dismiss="toast" aria-label="Cerrar"></button>
        </div>
    </div>
`;
document.body.appendChild(toastWrapper);

const toastEl = document.getElementById('toastCarrito');
const toastJuegoNombre = document.getElementById('toast-juego-nombre');
const toastBootstrap = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2800 });

document.getElementById('btn-toast-ver').addEventListener('click', () => {
    toastBootstrap.hide();
    bootstrap.Modal.getOrCreateInstance(document.getElementById('modalCarrito')).show();
});

const modalFooter = document.querySelector('#modalCarrito .modal-footer');
if (modalFooter && !document.getElementById('btn-finalizar-compra')) {
    const btnComprar = document.createElement('button');
    btnComprar.type = 'button';
    btnComprar.id = 'btn-finalizar-compra';
    btnComprar.className = 'btn btn-xbox-green';
    btnComprar.innerHTML = '<i class="bi bi-bag-check-fill me-1"></i>Finalizar Compra';
    modalFooter.appendChild(btnComprar);

    btnComprar.addEventListener('click', () => {
        if (carrito.length === 0) return;
        carrito = [];
        guardarYActualizarCarrito();
        listaCarrito.innerHTML = `
            <li class="list-group-item text-center py-4">
                <i class="bi bi-patch-check-fill fs-1 d-block mb-2" style="color: #20e070;"></i>
                <strong class="d-block fs-5">¡Pedido confirmado!</strong>
                <span class="text-white-50 small">Gracias por comprar en PixelVerse Games.</span>
            </li>
        `;
        setTimeout(() => {
            bootstrap.Modal.getOrCreateInstance(document.getElementById('modalCarrito')).hide();
            actualizarCarritoUI();
        }, 2000);
    });
}

// ==========================================
// 2. CARRITO CON DELEGACIÓN DE EVENTOS
// ==========================================
document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-agregar');
    if (!btn) return;

    const nombre = btn.getAttribute('data-nombre');
    const precio = parseFloat(btn.getAttribute('data-precio'));

    const existente = carrito.find(item => item.nombre === nombre);
    if (existente) {
        existente.cantidad += 1;
    } else {
        carrito.push({ nombre, precio, cantidad: 1 });
    }

    guardarYActualizarCarrito();

    if (!btn.dataset.originalHtml) {
        btn.dataset.originalHtml = btn.innerHTML;
    }
    clearTimeout(btn._resetTimer);
    btn.innerHTML = '<i class="bi bi-check-lg me-1"></i> ¡Agregado!';
    btn.classList.add('btn-agregado-ok');

    btn._resetTimer = setTimeout(() => {
        btn.innerHTML = btn.dataset.originalHtml;
        btn.classList.remove('btn-agregado-ok');
    }, 1100);

    if (btnCarritoNav) {
        btnCarritoNav.classList.remove('cart-bounce');
        void btnCarritoNav.offsetWidth;
        btnCarritoNav.classList.add('cart-bounce');
    }

    toastJuegoNombre.innerText = nombre;
    toastBootstrap.show();
});

function guardarYActualizarCarrito() {
    localStorage.setItem('pixelverse_carrito', JSON.stringify(carrito));
    actualizarCarritoUI();
}

function actualizarCarritoUI() {
    const totalUnidades = carrito.reduce((suma, item) => suma + item.cantidad, 0);
    contadorCarrito.innerText = totalUnidades;
    listaCarrito.innerHTML = '';

    const btnComprar = document.getElementById('btn-finalizar-compra');

    if (carrito.length === 0) {
        listaCarrito.innerHTML = '<li class="list-group-item text-center text-white-50">Tu carrito está vacío.</li>';
        totalCarrito.innerText = '$0 MXN';
        if (btnComprar) btnComprar.disabled = true;
        return;
    }

    if (btnComprar) btnComprar.disabled = false;

    let total = 0;
    carrito.forEach((item, index) => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;

        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center gap-2';
        li.innerHTML = `
            <div class="me-auto">
                <div class="fw-semibold">${item.nombre}</div>
                <small class="text-white-50">$${item.precio} MXN c/u</small>
            </div>
            <div class="d-flex align-items-center gap-1">
                <button class="btn btn-sm btn-outline-light px-2 py-0" onclick="cambiarCantidad(${index}, -1)">-</button>
                <span class="px-2 fw-bold">${item.cantidad}</span>
                <button class="btn btn-sm btn-outline-light px-2 py-0" onclick="cambiarCantidad(${index}, 1)">+</button>
            </div>
            <span class="precio-xbox fw-bold ms-2">$${subtotal}</span>
            <button class="btn btn-sm btn-outline-danger ms-1" onclick="eliminarProducto(${index})" title="Eliminar">&times;</button>
        `;
        listaCarrito.appendChild(li);
    });

    totalCarrito.innerText = `$${total} MXN`;
}

function cambiarCantidad(index, delta) {
    carrito[index].cantidad += delta;
    if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
    }
    guardarYActualizarCarrito();
}

function eliminarProducto(index) {
    carrito.splice(index, 1);
    guardarYActualizarCarrito();
}

if (btnVaciar) {
    btnVaciar.addEventListener('click', () => {
        carrito = [];
        guardarYActualizarCarrito();
    });
}

// ==========================================
// 3. FILTRO DINÁMICO POR CONSOLA
// ==========================================
const botonesFiltro = document.querySelectorAll('.btn-filtro');

function aplicarFiltroActual() {
    const botonActivo = document.querySelector('.btn-filtro.active');
    const filtro = botonActivo ? botonActivo.getAttribute('data-filtro') : 'todos';

    document.querySelectorAll('.tarjeta-producto').forEach(tarjeta => {
        if (filtro === 'todos' || tarjeta.getAttribute('data-categoria') === filtro) {
            tarjeta.style.display = 'block';
        } else {
            tarjeta.style.display = 'none';
        }
    });
}

botonesFiltro.forEach(boton => {
    boton.addEventListener('click', () => {
        botonesFiltro.forEach(b => b.classList.remove('active'));
        boton.classList.add('active');
        aplicarFiltroActual();
    });
});

// ==========================================
// 4. PANEL DE ADMINISTRACIÓN (CRUD JUEGOS)
// ==========================================
const loginView = document.getElementById('admin-login-view');
const panelView = document.getElementById('admin-panel-view');
const formAdminLogin = document.getElementById('form-admin-login');
const adminLoginError = document.getElementById('admin-login-error');
const btnAdminLogout = document.getElementById('btn-admin-logout');
const formNuevoJuego = document.getElementById('form-nuevo-juego');
const adminListaJuegos = document.getElementById('admin-lista-juegos');

function verificarSesionAdmin() {
    const autenticado = sessionStorage.getItem('pixelverse_admin_auth') === 'true';
    if (loginView && panelView) {
        loginView.classList.toggle('d-none', autenticado);
        panelView.classList.toggle('d-none', !autenticado);
    }
}

if (formAdminLogin) {
    formAdminLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        const pass = document.getElementById('admin-password').value;
        if (pass === ADMIN_CLAVE) {
            sessionStorage.setItem('pixelverse_admin_auth', 'true');
            adminLoginError.classList.add('d-none');
            formAdminLogin.reset();
            verificarSesionAdmin();
        } else {
            adminLoginError.classList.remove('d-none');
        }
    });
}

if (btnAdminLogout) {
    btnAdminLogout.addEventListener('click', () => {
        sessionStorage.removeItem('pixelverse_admin_auth');
        verificarSesionAdmin();
    });
}

// Comprimir imagen subida a Base64 ligero para guardarla en localStorage
function procesarImagenArchivo(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const maxW = 500;
                const scale = Math.min(1, maxW / img.width);
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.78));
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });
}

function obtenerEstiloConsola(consola) {
    if (consola === 'playstation') {
        return { border: 'border-primary', badge: 'bg-primary', icon: 'bi-playstation', btn: 'btn-primary', defaultTag: 'PS5' };
    }
    if (consola === 'nintendo') {
        return { border: 'border-danger', badge: 'bg-danger', icon: 'bi-nintendo-switch', btn: 'btn-danger', defaultTag: 'Switch' };
    }
    return { border: 'border-success', badge: 'bg-success', icon: 'bi-xbox', btn: 'btn-success', defaultTag: 'Xbox Series X|S' };
}

function renderizarJuegosAdmin() {
    // Eliminar tarjetas dinámicas anteriores para volver a pintarlas limpias
    document.querySelectorAll('.tarjeta-admin-custom').forEach(el => el.remove());

    if (adminListaJuegos) {
        adminListaJuegos.innerHTML = '';
    }

    if (juegosExtra.length === 0) {
        if (adminListaJuegos) {
            adminListaJuegos.innerHTML = '<li class="list-group-item text-center text-white-50">Aún no has agregado juegos personalizados.</li>';
        }
        aplicarFiltroActual();
        return;
    }

    juegosExtra.forEach((juego, index) => {
        const estilo = obtenerEstiloConsola(juego.consola);
        const etiqueta = juego.etiqueta || estilo.defaultTag;

        // 1. Insertar tarjeta en el catálogo principal
        if (contenedorProductos) {
            const col = document.createElement('div');
            col.className = 'col-md-4 tarjeta-producto tarjeta-admin-custom';
            col.setAttribute('data-categoria', juego.consola);
            col.innerHTML = `
                <div class="card card-xbox h-100 text-white ${estilo.border}">
                    <img src="${juego.imagen}" class="card-img-top" alt="${juego.nombre}" onerror="this.src='banner.jpg'">
                    <div class="card-body d-flex flex-column">
                        <span class="badge ${estilo.badge} mb-2 w-auto me-auto">
                            <i class="bi ${estilo.icon} me-1"></i>${etiqueta}
                        </span>
                        <h5 class="card-title">${juego.nombre}</h5>
                        <p class="card-text text-white-50">${juego.descripcion}</p>
                        <p class="fw-bold precio-xbox fs-4 mt-auto">$${juego.precio.toLocaleString('es-MX')} MXN</p>
                        <button class="btn ${estilo.btn} w-100 btn-agregar" data-nombre="${juego.nombre} (${etiqueta})" data-precio="${juego.precio}">
                            <i class="bi bi-cart-plus me-1"></i>Agregar al Carrito
                        </button>
                    </div>
                </div>
            `;
            contenedorProductos.appendChild(col);
        }

        // 2. Insertar fila en la lista de administración
        if (adminListaJuegos) {
            const li = document.createElement('li');
            li.className = 'list-group-item d-flex justify-content-between align-items-center';
            li.innerHTML = `
                <div class="d-flex align-items-center gap-2">
                    <img src="${juego.imagen}" alt="" style="width: 42px; height: 42px; object-fit: cover; border-radius: 6px;" onerror="this.src='banner.jpg'">
                    <div>
                        <strong class="d-block">${juego.nombre}</strong>
                        <small class="text-white-50">${etiqueta} • $${juego.precio} MXN</small>
                    </div>
                </div>
                <button type="button" class="btn btn-sm btn-outline-danger" onclick="eliminarJuegoAdmin(${index})">
                    <i class="bi bi-trash"></i> Eliminar
                </button>
            `;
            adminListaJuegos.appendChild(li);
        }
    });

    aplicarFiltroActual();
}

if (formNuevoJuego) {
    formNuevoJuego.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nombre = document.getElementById('juego-nombre').value.trim();
        const consola = document.getElementById('juego-consola').value;
        const precio = parseFloat(document.getElementById('juego-precio').value);
        const etiqueta = document.getElementById('juego-etiqueta').value.trim();
        const descripcion = document.getElementById('juego-descripcion').value.trim();
        const fileInput = document.getElementById('juego-imagen-file');
        const urlInput = document.getElementById('juego-imagen-url').value.trim();

        let imagenFinal = urlInput || 'banner.jpg';
        if (fileInput.files && fileInput.files[0]) {
            imagenFinal = await procesarImagenArchivo(fileInput.files[0]);
        }

        juegosExtra.push({ nombre, consola, precio, etiqueta, descripcion, imagen: imagenFinal });
        localStorage.setItem('pixelverse_juegos_admin', JSON.stringify(juegosExtra));

        formNuevoJuego.reset();
        renderizarJuegosAdmin();
    });
}

function eliminarJuegoAdmin(index) {
    juegosExtra.splice(index, 1);
    localStorage.setItem('pixelverse_juegos_admin', JSON.stringify(juegosExtra));
    renderizarJuegosAdmin();
}

// ==========================================
// 5. FORMULARIO DE CONTACTO
// ==========================================
const formContacto = document.getElementById('formContacto');
const alertaContacto = document.getElementById('alertaContacto');

if (formContacto) {
    formContacto.addEventListener('submit', (e) => {
        e.preventDefault();
        alertaContacto.classList.remove('d-none');
        formContacto.reset();
        setTimeout(() => {
            alertaContacto.classList.add('d-none');
        }, 4000);
    });
}

// Inicializar aplicación al cargar
verificarSesionAdmin();
renderizarJuegosAdmin();
actualizarCarritoUI();