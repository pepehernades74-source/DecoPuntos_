// UI Module
const UI = {
    // Actualizar dashboard
    actualizarDashboard: function() {
        const elementos = {
            'eco-puntos': Data.state.ecoCreditos.toFixed(2),
            'val-waste': Data.state.residuosRecibidos,
            'val-alerts': Data.state.alertasActivas,
            'val-trees': Data.state.arbolesSalvados,
            'txt-progress': `${Data.state.metaLograda}%`,
            'header-points': Math.floor(Data.state.ecoCreditos),
            'footer-waste': `${Data.state.residuosRecibidos} kg`,
            'footer-points': Math.floor(Data.state.ecoCreditos)
        };
        
        for (const [id, value] of Object.entries(elementos)) {
            const el = document.getElementById(id);
            if (el) el.innerText = value;
        }
        
        const barProgress = document.getElementById('bar-progress');
        if (barProgress) barProgress.style.width = `${Data.state.metaLograda}%`;
        
        const rewardBar = document.getElementById('reward-progress-bar');
        if (rewardBar) rewardBar.style.width = `${(Data.state.ecoCreditos / 100) * 100}%`;
        
        // Actualizar analíticas si está visible
        const anaWaste = document.getElementById('ana-waste');
        if (anaWaste) {
            document.getElementById('ana-waste').innerText = Data.state.residuosRecibidos;
            document.getElementById('ana-credits').innerText = Data.state.ecoCreditos.toFixed(2);
            document.getElementById('ana-alerts').innerText = Data.state.alertasActivas;
            document.getElementById('ana-meta').innerText = `${Data.state.metaLograda}%`;
        }
        
        // Actualizar nombre de usuario en sidebar
        if (Data.state.usuarioActual) {
            const sidebarUserName = document.getElementById('sidebarUserName');
            const userAvatar = document.getElementById('userAvatar');
            const headerAvatar = document.getElementById('headerAvatar');
            const nombreMostrar = Data.state.usuarioActual.nombre.split(' ')[0];
            
            if (sidebarUserName) sidebarUserName.textContent = Data.state.usuarioActual.nombre;
            if (userAvatar) userAvatar.textContent = nombreMostrar.charAt(0).toUpperCase();
            if (headerAvatar) headerAvatar.textContent = nombreMostrar.charAt(0).toUpperCase();
        }
    },

    // Agregar al log
    agregarAlLog: function(texto) {
        const logList = document.getElementById('log-list');
        if (!logList) return;
        
        const item = document.createElement('div');
        item.className = 'log-item';
        const ahora = new Date();
        const hora = ahora.toLocaleTimeString().substring(0, 5);
        
        item.innerHTML = `
            <span class="log-icon">📋</span>
            <div class="log-content">
                <span class="log-time">${hora}</span>
                <span class="log-text">${texto}</span>
            </div>
        `;
        
        logList.prepend(item);
        
        while (logList.children.length > 30) {
            logList.removeChild(logList.lastChild);
        }
    },

    limpiarLog: function() {
        const logList = document.getElementById('log-list');
        if (logList) {
            logList.innerHTML = '';
            this.agregarAlLog(I18n.get('log_cleared'));
            this.mostrarNotificacion(I18n.get('log_cleared'), 'info');
        }
    },

    // Mostrar notificación
    mostrarNotificacion: function(mensaje, tipo = 'info') {
        const container = document.getElementById('notification-container');
        if (!container) return;
        
        const notification = document.createElement('div');
        notification.className = 'notification';
        
        const iconos = {
            success: '✅',
            warning: '⚠️',
            error: '❌',
            info: 'ℹ️'
        };
        
        notification.innerHTML = `
            <span>${iconos[tipo] || 'ℹ️'}</span>
            <span>${mensaje}</span>
        `;
        
        container.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) notification.parentNode.removeChild(notification);
            }, 300);
        }, 3000);
    },

    // Navegación entre vistas
    navegar: function(viewId) {
        document.querySelectorAll('.content-view').forEach(view => {
            view.classList.remove('active');
        });

        const targetView = document.getElementById(`view-${viewId}`);
        if (targetView) {
            targetView.classList.add('active');
        }

        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        let activeBtnId;
        if (viewId === 'map-real') activeBtnId = 'link-map';
        else if (viewId === 'scan') activeBtnId = 'link-scan';
        else if (viewId === 'ana') activeBtnId = 'link-ana';
        else if (viewId === 'challenges') activeBtnId = 'link-challenges';
        else activeBtnId = 'link-dash';
        
        const activeBtn = document.getElementById(activeBtnId);
        if(activeBtn) activeBtn.classList.add('active');
        
        this.cerrarMenuEnMovil();
    },

    // Menú móvil
    toggleMenu: function() {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.toggle('mobile-open');
        
        let overlay = document.getElementById('menuOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'menuOverlay';
            overlay.className = 'menu-overlay';
            overlay.onclick = () => this.cerrarMenuEnMovil();
            document.body.appendChild(overlay);
        }
        
        if (sidebar.classList.contains('mobile-open')) {
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        } else {
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    },

    cerrarMenuEnMovil: function() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('menuOverlay');
        if (sidebar) sidebar.classList.remove('mobile-open');
        if (overlay) overlay.classList.remove('active');
        document.body.style.overflow = '';
    },

    // Mostrar perfil
    mostrarPerfil: function() {
        const mensaje = I18n.idiomaActual === 'es'
            ? `👤 Usuario: ${Data.state.usuarioActual?.nombre || 'Usuario'} | Puntos: ${Math.floor(Data.state.ecoCreditos)} | Reciclaje: ${Data.state.residuosRecibidos}kg`
            : `👤 User: ${Data.state.usuarioActual?.nombre || 'User'} | Points: ${Math.floor(Data.state.ecoCreditos)} | Recycling: ${Data.state.residuosRecibidos}kg`;
        this.mostrarNotificacion(mensaje, 'info');
    },

    // Renderizar vistas
    renderizarVistas: function() {
        const container = document.getElementById('viewContainer');
        if (!container) return;
        
        const vistasHtml = `
            <!-- Dashboard View -->
            <div id="view-dash" class="content-view active">
                <div class="dashboard-grid">
                    <div class="glass-card widget-stats">
                        <div class="card-header">
                            <h3 data-i18n="environmental_metrics">Métricas Ambientales</h3>
                            <div class="badge-live">
                                <span class="pulse-dot"></span>
                                <span data-i18n="live">En Vivo</span>
                            </div>
                        </div>
                        <div class="stats-row">
                            <div class="stat-box">
                                <span class="stat-icon">♻️</span>
                                <span class="stat-value" id="val-waste">0</span>
                                <span class="stat-unit" data-i18n="kg_unit">kg</span>
                                <span class="stat-label" data-i18n="waste_recycled">Residuos Reciclados</span>
                            </div>
                            <div class="stat-box">
                                <span class="stat-icon">⚠️</span>
                                <span class="stat-value" id="val-alerts">0</span>
                                <span class="stat-label" data-i18n="active_alerts">Alertas Activas</span>
                            </div>
                            <div class="stat-box">
                                <span class="stat-icon">🌳</span>
                                <span class="stat-value" id="val-trees">0</span>
                                <span class="stat-label" data-i18n="trees_saved">Árboles Salvados</span>
                            </div>
                        </div>
                        <div class="progress-wrapper">
                            <div class="progress-info">
                                <span data-i18n="weekly_goal">📊 Meta Semanal de Reciclaje</span>
                                <span class="progress-percent" id="txt-progress">0%</span>
                            </div>
                            <div class="progress-track">
                                <div class="progress-bar" id="bar-progress" style="width: 0%;"></div>
                            </div>
                        </div>
                    </div>

                    <div class="glass-card widget-wallet">
                        <div class="card-header">
                            <h3 data-i18n="ecocredits_title">Mis EcoCréditos</h3>
                            <span class="material-icons-round icon-subtle">account_balance_wallet</span>
                        </div>
                        <div class="wallet-balance">
                            <span class="currency">$</span>
                            <span class="balance-value" id="eco-puntos">0.00</span>
                            <span class="currency-small" data-i18n="mxn">MXN</span>
                        </div>
                        <div class="wallet-footer">
                            <div class="reward-progress">
                                <span data-i18n="next_achievement">Próximo logro: 100 pts</span>
                                <div class="mini-progress">
                                    <div class="mini-progress-bar" id="reward-progress-bar" style="width: 0%"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="glass-card widget-quick-scan">
                        <div class="card-header">
                            <h3 data-i18n="quick_scan">Escaneo Rápido</h3>
                            <span class="material-icons-round">touch_app</span>
                        </div>
                        <div class="quick-scan-area" onclick="Recycling.procesarEscaneo()">
                            <div class="scan-animation">
                                <span class="material-icons-round">qr_code_scanner</span>
                                <span class="scan-text" data-i18n="tap_to_scan">Toca para escanear</span>
                            </div>
                        </div>
                    </div>

                    <div class="glass-card widget-log">
                        <div class="card-header">
                            <h3 data-i18n="recent_activity">Actividad Reciente</h3>
                            <button class="btn-text" onclick="UI.limpiarLog()">
                                <span class="material-icons-round">delete_sweep</span>
                                <span data-i18n="clear">Limpiar</span>
                            </button>
                        </div>
                        <div class="log-container" id="log-list">
                            <div class="log-item system">
                                <span class="log-icon">🌱</span>
                                <div class="log-content">
                                    <span class="log-time">Ahora</span>
                                    <span class="log-text" data-i18n="system_ready">Sistema listo para reciclar</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Scan View -->
            <div id="view-scan" class="content-view">
                <div class="glass-card full-card scan-card">
                    <div class="card-header">
                        <h2 data-i18n="smart_scanner">Escáner Inteligente</h2>
                        <button class="btn-icon" onclick="UI.navegar('dash')">
                            <span class="material-icons-round">close</span>
                        </button>
                    </div>
                    
                    <div class="scanner-full">
                        <div class="scanner-viewport-full" id="scannerFull">
                            <div class="scanner-laser-full" id="laserFull"></div>
                            <div class="viewport-overlay-full">
                                <div class="scan-guide">
                                    <span class="material-icons-round">camera_alt</span>
                                    <p id="scan-status-full" data-i18n="ready_to_scan">Listo para escanear</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="material-selector">
                            <h4 data-i18n="select_material">Selecciona tipo de material</h4>
                            <div class="material-buttons">
                                <button class="material-btn" data-material="plastic" onclick="Recycling.seleccionarMaterial('plastic')">
                                    <span>🥤</span>
                                    <span data-i18n="material_plastic">Plástico</span>
                                </button>
                                <button class="material-btn" data-material="glass" onclick="Recycling.seleccionarMaterial('glass')">
                                    <span>🍾</span>
                                    <span data-i18n="material_glass">Vidrio</span>
                                </button>
                                <button class="material-btn" data-material="paper" onclick="Recycling.seleccionarMaterial('paper')">
                                    <span>📄</span>
                                    <span data-i18n="material_paper">Papel</span>
                                </button>
                                <button class="material-btn" data-material="metal" onclick="Recycling.seleccionarMaterial('metal')">
                                    <span>🥫</span>
                                    <span data-i18n="material_metal">Metal</span>
                                </button>
                            </div>
                        </div>
                        
                        <button class="btn-primary btn-large" onclick="Recycling.procesarEscaneoFull()">
                            <span class="material-icons-round">qr_code_scanner</span>
                            <span data-i18n="scan_with_ai">Escanear con IA</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Map View -->
            <div id="view-map-real" class="content-view">
                <div class="glass-card map-container-full">
                    <div class="card-header">
                        <h2 data-i18n="nearby_centers">Centros de Reciclaje Cercanos</h2>
                        <button class="btn-icon" onclick="UI.navegar('dash')">
                            <span class="material-icons-round">arrow_back</span>
                        </button>
                    </div>
                    
                    <div class="distance-filter">
                        <button class="filter-btn active" onclick="Recycling.filtrarDistancia('all')" data-i18n="all">Todos</button>
                        <button class="filter-btn" onclick="Recycling.filtrarDistancia('5km')" data-i18n="less_5km">&lt; 5km</button>
                        <button class="filter-btn" onclick="Recycling.filtrarDistancia('10km')" data-i18n="less_10km">&lt; 10km</button>
                    </div>
                    
                    <div class="map-layout">
                        <div class="map-box">
                            <iframe 
                                src="https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d13963.308703138377!2d-113.5358535!3d31.317072!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1sreciclaje!5e0!3m2!1ses-419!2smx!4v1711394000000!5m2!1ses-419!2smx" 
                                width="100%" height="300" style="border:0; border-radius: 15px;" allowfullscreen="" loading="lazy">
                            </iframe>
                        </div>
                        <div class="map-sidebar" id="centros-list">
                            ${Data.centrosReciclaje.map(centro => `
                                <div class="place-card" data-distance="${centro.distancia}">
                                    <div class="place-header">
                                        <strong>${centro.nombre}</strong>
                                        <span class="distance-badge">${centro.distancia} km</span>
                                    </div>
                                    <p>${centro.direccion}</p>
                                    <div class="place-footer">
                                        ${centro.tags.map(tag => `<span class="tag ${tag}" data-i18n="${tag === 'open' ? 'open' : tag === 'official' ? 'official_point' : 'metals'}">${tag === 'open' ? '🟢 Abierto' : tag === 'official' ? '✅ Punto Oficial' : '⚙️ Metales'}</span>`).join('')}
                                        <span class="tag hours">${centro.horario}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Analytics View -->
            <div id="view-ana" class="content-view">
                <div class="glass-card analytics-card">
                    <div class="card-header">
                        <h2 data-i18n="environmental_stats">Estadísticas Ambientales</h2>
                        <select id="period-select" onchange="Recycling.cambiarPeriodo()" class="period-select">
                            <option value="week" data-i18n="this_week">Esta semana</option>
                            <option value="month" data-i18n="this_month">Este mes</option>
                            <option value="year" data-i18n="this_year">Este año</option>
                        </select>
                    </div>
                    
                    <div class="analytics-grid">
                        <div class="analytics-stat">
                            <span class="analytics-icon">♻️</span>
                            <span class="analytics-value" id="ana-waste">0</span>
                            <span class="analytics-label" data-i18n="kg_recycled">kg Reciclados</span>
                            <span class="trend up">↑ 12%</span>
                        </div>
                        <div class="analytics-stat">
                            <span class="analytics-icon">💰</span>
                            <span class="analytics-value" id="ana-credits">0</span>
                            <span class="analytics-label" data-i18n="ecocredits">EcoCréditos</span>
                            <span class="trend up">↑ 8%</span>
                        </div>
                        <div class="analytics-stat">
                            <span class="analytics-icon">⚠️</span>
                            <span class="analytics-value" id="ana-alerts">0</span>
                            <span class="analytics-label" data-i18n="alerts">Alertas</span>
                            <span class="trend down">↓ 5%</span>
                        </div>
                        <div class="analytics-stat">
                            <span class="analytics-icon">🎯</span>
                            <span class="analytics-value" id="ana-meta">0%</span>
                            <span class="analytics-label" data-i18n="goal_achieved">Meta Cumplida</span>
                            <span class="trend up">↑ 15%</span>
                        </div>
                    </div>
                    
                    <div class="chart-container">
                        <h4 data-i18n="weekly_progress">Progreso Semanal</h4>
                        <div class="bar-chart" id="bar-chart">
                            ${Data.datosSemanales.map((valor, index) => `
                                <div class="bar-item">
                                    <div class="bar" style="height: ${valor}%"></div>
                                    <span data-i18n="${['mon', 'tue', 'wed', 'thu', 'fri'][index]}">${['Lun', 'Mar', 'Mié', 'Jue', 'Vie'][index]}</span>
                                    <span class="bar-value">${valor}kg</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Challenges View -->
            <div id="view-challenges" class="content-view">
                <div class="glass-card challenges-card">
                    <div class="card-header">
                        <h2 data-i18n="environmental_challenges">🏆 Desafíos Ambientales</h2>
                    </div>
                    <div class="challenges-grid">
                        <div class="challenge-card">
                            <div class="challenge-icon">🌍</div>
                            <div class="challenge-info">
                                <h4 data-i18n="challenge_recycle_100">Recicla 100kg</h4>
                                <p data-i18n="challenge_recycle_desc">Completa tu primera meta</p>
                                <div class="challenge-progress">
                                    <div class="challenge-progress-bar" style="width: ${Math.min((Data.state.residuosRecibidos / 100) * 100, 100)}%"></div>
                                </div>
                                <span class="challenge-stats">${Math.min(Data.state.residuosRecibidos, 100)}/100 kg</span>
                            </div>
                            <span class="reward">+50 pts</span>
                        </div>
                        <div class="challenge-card">
                            <div class="challenge-icon">🏃</div>
                            <div class="challenge-info">
                                <h4 data-i18n="challenge_streak">Racha de 7 días</h4>
                                <p data-i18n="challenge_streak_desc">Recicla por 7 días seguidos</p>
                                <div class="challenge-progress">
                                    <div class="challenge-progress-bar" style="width: 43%"></div>
                                </div>
                                <span class="challenge-stats">3/7 días</span>
                            </div>
                            <span class="reward">+100 pts</span>
                        </div>
                        <div class="challenge-card">
                            <div class="challenge-icon">👥</div>
                            <div class="challenge-info">
                                <h4 data-i18n="challenge_invite">Invita a 5 amigos</h4>
                                <p data-i18n="challenge_invite_desc">Comparte la iniciativa</p>
                                <div class="challenge-progress">
                                    <div class="challenge-progress-bar" style="width: 20%"></div>
                                </div>
                                <span class="challenge-stats">1/5 amigos</span>
                            </div>
                            <span class="reward">+200 pts</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        container.innerHTML = vistasHtml;
    },

    // Inicializar eventos
    initEventos: function() {
        // Menú móvil
        const menuToggle = document.getElementById('menuToggle');
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        
        if (menuToggle) menuToggle.onclick = () => this.toggleMenu();
        if (mobileMenuBtn) mobileMenuBtn.onclick = () => this.toggleMenu();
        
        // Navegación
        document.querySelectorAll('.nav-link[data-view]').forEach(link => {
            link.onclick = (e) => {
                e.preventDefault();
                const view = link.getAttribute('data-view');
                if (view) this.navegar(view);
            };
        });
        
        // Cerrar menú al hacer clic fuera
        document.addEventListener('click', (e) => {
            const sidebar = document.getElementById('sidebar');
            const menuToggleBtn = document.getElementById('menuToggle');
            if (sidebar && sidebar.classList.contains('mobile-open')) {
                if (!sidebar.contains(e.target) && e.target !== menuToggleBtn && !menuToggleBtn?.contains(e.target)) {
                    this.cerrarMenuEnMovil();
                }
            }
        });
        
        // Manejar resize
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                const sidebar = document.getElementById('sidebar');
                const overlay = document.getElementById('menuOverlay');
                if (sidebar) sidebar.classList.remove('mobile-open');
                if (overlay) overlay.classList.remove('active');
                if (document.body) document.body.style.overflow = '';
            }
        });
    }
};