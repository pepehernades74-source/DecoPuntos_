// Data Management Module
const Data = {
    // Estado de la aplicación
    state: {
        ecoCreditos: 0.00,
        residuosRecibidos: 0,
        alertasActivas: 0,
        metaLograda: 0,
        arbolesSalvados: 0,
        usuarioActual: null,
        terminosAceptados: false,
        materialSeleccionado: 'plastic',
        centroFiltro: 'all'
    },

    // Precios por material
    preciosMaterial: {
        plastic: 12.50,
        glass: 15.00,
        paper: 8.00,
        metal: 20.00
    },

    // Nombres de materiales
    nombresMaterial: {
        plastic: { es: 'Plástico', en: 'Plastic' },
        glass: { es: 'Vidrio', en: 'Glass' },
        paper: { es: 'Papel', en: 'Paper' },
        metal: { es: 'Metal', en: 'Metal' }
    },

    // Usuarios registrados
    usuariosRegistrados: [],

    // Centros de reciclaje
    centrosReciclaje: [
        { nombre: "♻️ Soporte Ambiental Reciclados", direccion: "Blvd. Josefa Ortiz de Domínguez #285", distancia: 3, horario: "08:00 - 18:00", tags: ["open"] },
        { nombre: "🏛️ Centro de Acopio Municipal", direccion: "Belisario Domínguez & C. 10", distancia: 4, horario: "09:00 - 17:00", tags: ["official"] },
        { nombre: "🔩 Recicladora Cesar", direccion: "12 de Octubre 296, La Termoelectrica", distancia: 6, horario: "08:30 - 19:00", tags: ["metal"] }
    ],

    // Datos de gráficos
    datosSemanales: [65, 45, 80, 55, 70],

    // Inicializar datos
    init: function() {
        this.cargarUsuarios();
        this.cargarSesion();
    },

    cargarUsuarios: function() {
        const usuariosGuardados = localStorage.getItem('ecosinergia_usuarios');
        if (usuariosGuardados) {
            this.usuariosRegistrados = JSON.parse(usuariosGuardados);
        } else {
            this.usuariosRegistrados = [
                {
                    id: 1,
                    nombre: "Admin Sistema",
                    email: "admin@ecosinergia.com",
                    password: "admin123",
                    fechaRegistro: new Date().toISOString(),
                    reciclajeTotal: 0,
                    puntos: 0
                }
            ];
            this.guardarUsuarios();
        }
    },

    guardarUsuarios: function() {
        localStorage.setItem('ecosinergia_usuarios', JSON.stringify(this.usuariosRegistrados));
    },

    cargarSesion: function() {
        const sesionActiva = localStorage.getItem('ecosinergia_sesion');
        const terminosAceptadosStorage = localStorage.getItem('ecosinergia_terminos');
        
        if (sesionActiva && terminosAceptadosStorage === 'true') {
            this.state.usuarioActual = JSON.parse(sesionActiva);
            this.state.terminosAceptados = true;
            this.cargarDatosUsuario();
            return true;
        }
        return false;
    },

    cargarDatosUsuario: function() {
        if (this.state.usuarioActual) {
            const datosUsuario = localStorage.getItem(`ecosinergia_datos_${this.state.usuarioActual.id}`);
            if (datosUsuario) {
                const datos = JSON.parse(datosUsuario);
                this.state.ecoCreditos = datos.ecoCreditos || 0;
                this.state.residuosRecibidos = datos.residuosRecibidos || 0;
                this.state.alertasActivas = datos.alertasActivas || 0;
                this.state.metaLograda = datos.metaLograda || 0;
                this.state.arbolesSalvados = datos.arbolesSalvados || 0;
            }
        }
    },

    guardarDatosUsuario: function() {
        if (this.state.usuarioActual) {
            const datos = {
                ecoCreditos: this.state.ecoCreditos,
                residuosRecibidos: this.state.residuosRecibidos,
                alertasActivas: this.state.alertasActivas,
                metaLograda: this.state.metaLograda,
                arbolesSalvados: this.state.arbolesSalvados,
                ultimaActualizacion: new Date().toISOString()
            };
            localStorage.setItem(`ecosinergia_datos_${this.state.usuarioActual.id}`, JSON.stringify(datos));
            
            // Actualizar en lista de usuarios
            const usuarioIndex = this.usuariosRegistrados.findIndex(u => u.id === this.state.usuarioActual.id);
            if (usuarioIndex !== -1) {
                this.usuariosRegistrados[usuarioIndex].reciclajeTotal = this.state.residuosRecibidos;
                this.usuariosRegistrados[usuarioIndex].puntos = this.state.ecoCreditos;
                this.guardarUsuarios();
            }
        }
    },

    actualizarMeta: function() {
        this.state.metaLograda = Math.min(Math.floor((this.state.residuosRecibidos / 200) * 100), 100);
        this.state.arbolesSalvados = Math.floor(this.state.residuosRecibidos / 50);
    },

    agregarReciclaje: function(cantidad, puntos) {
        this.state.ecoCreditos += puntos;
        this.state.residuosRecibidos += cantidad;
        this.actualizarMeta();
        this.guardarDatosUsuario();
    },

    agregarAlerta: function() {
        this.state.alertasActivas++;
        this.guardarDatosUsuario();
    }
};