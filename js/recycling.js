// Recycling Module
const Recycling = {
    materialSeleccionado: 'plastic',

    seleccionarMaterial: function(material) {
        this.materialSeleccionado = material;
        document.querySelectorAll('.material-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const selectedBtn = document.querySelector(`.material-btn[data-material="${material}"]`);
        if (selectedBtn) selectedBtn.classList.add('active');
        UI.mostrarNotificacion(`Material seleccionado: ${Data.nombresMaterial[material][I18n.idiomaActual]}`, 'info');
    },

    procesarEscaneo: function() {
        const cantidad = Math.floor(Math.random() * 15) + 5;
        const puntos = Data.preciosMaterial[this.materialSeleccionado] * (cantidad / 10);
        
        this.procesarReciclaje(cantidad, puntos);
        UI.mostrarNotificacion(`📸 ${I18n.get('scan_complete')} +${cantidad}kg de ${Data.nombresMaterial[this.materialSeleccionado][I18n.idiomaActual]}`, 'success');
    },

    procesarEscaneoFull: function() {
        const laserFull = document.getElementById('laserFull');
        const statusFull = document.getElementById('scan-status-full');
        
        if (laserFull) {
            laserFull.style.display = 'block';
            if (statusFull) statusFull.textContent = I18n.get('scanning');
        }

        setTimeout(() => {
            if (laserFull) {
                laserFull.style.display = 'none';
            }
            
            const cantidad = Math.floor(Math.random() * 20) + 8;
            const puntos = Data.preciosMaterial[this.materialSeleccionado] * (cantidad / 10);
            
            this.procesarReciclaje(cantidad, puntos);
            
            if (statusFull) {
                statusFull.textContent = `✅ ${cantidad}kg de ${Data.nombresMaterial[this.materialSeleccionado][I18n.idiomaActual]} detectado!`;
                setTimeout(() => {
                    statusFull.textContent = I18n.get('ready_to_scan');
                }, 2500);
            }
            
            UI.mostrarNotificacion(`🎯 ${I18n.get('scan_complete')} +${cantidad}kg de ${Data.nombresMaterial[this.materialSeleccionado][I18n.idiomaActual]}`, 'success');
        }, 2000);
    },

    procesarReciclaje: function(cantidad, puntos) {
        Data.agregarReciclaje(cantidad, puntos);
        UI.actualizarDashboard();
        UI.agregarAlLog(`♻️ Reciclaje: +${cantidad}kg de ${Data.nombresMaterial[this.materialSeleccionado][I18n.idiomaActual]} (${puntos.toFixed(2)} pts)`);
        this.verificarLogros();
    },

    verificarLogros: function() {
        if (Data.state.residuosRecibidos >= 100 && Data.state.residuosRecibidos < 105) {
            const mensaje = I18n.idiomaActual === 'es' ? "🏆 Logro desbloqueado: ¡Reciclador Novato! (100kg)" : "🏆 Achievement unlocked: Novice Recycler! (100kg)";
            UI.mostrarNotificacion(mensaje, 'success');
            Data.state.ecoCreditos += 25;
            Data.guardarDatosUsuario();
            UI.actualizarDashboard();
        } else if (Data.state.residuosRecibidos >= 500 && Data.state.residuosRecibidos < 505) {
            const mensaje = I18n.idiomaActual === 'es' ? "🏆 Logro desbloqueado: ¡Guardian del Medio Ambiente! (500kg)" : "🏆 Achievement unlocked: Environmental Guardian! (500kg)";
            UI.mostrarNotificacion(mensaje, 'success');
            Data.state.ecoCreditos += 100;
            Data.guardarDatosUsuario();
            UI.actualizarDashboard();
        }
    },

    lanzarAlerta: function() {
        const mensajePrompt = I18n.idiomaActual === 'es' ? "Describe la anomalía ambiental que deseas reportar:" : "Describe the environmental anomaly you want to report:";
        const f = prompt(mensajePrompt);
        if(f && f.trim()) {
            Data.agregarAlerta();
            UI.actualizarDashboard();
            UI.agregarAlLog(`⚠️ ALERTA: ${f}`);
            UI.mostrarNotificacion(`✅ ${I18n.get('alert_reported')}`, 'success');
        } else if (f === "") {
            const mensajeError = I18n.idiomaActual === 'es' ? "Por favor, describe la anomalía" : "Please describe the anomaly";
            UI.mostrarNotificacion(mensajeError, 'warning');
        }
    },

    filtrarDistancia: function(filtro) {
        Data.state.centroFiltro = filtro;
        
        const botones = document.querySelectorAll('.filter-btn');
        botones.forEach(btn => {
            btn.classList.remove('active');
        });
        if (event && event.target) event.target.classList.add('active');
        
        const centros = document.querySelectorAll('.place-card');
        centros.forEach(centro => {
            const distancia = parseFloat(centro.getAttribute('data-distance') || 10);
            if (filtro === 'all') {
                centro.style.display = 'block';
            } else if (filtro === '5km' && distancia <= 5) {
                centro.style.display = 'block';
            } else if (filtro === '10km' && distancia <= 10) {
                centro.style.display = 'block';
            } else {
                centro.style.display = 'none';
            }
        });
    },

    cambiarPeriodo: function() {
        const periodo = document.getElementById('period-select').value;
        const mensaje = I18n.idiomaActual === 'es' 
            ? `Mostrando datos de ${periodo === 'week' ? 'esta semana' : periodo === 'month' ? 'este mes' : 'este año'}`
            : `Showing data for ${periodo === 'week' ? 'this week' : periodo === 'month' ? 'this month' : 'this year'}`;
        UI.mostrarNotificacion(mensaje, 'info');
    }
};