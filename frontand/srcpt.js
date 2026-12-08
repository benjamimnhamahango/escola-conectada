// ========================================
// SCRIPT.JS - Funções Comuns
// ========================================

const API_URL = '/api';
let token = localStorage.getItem('token');
let usuarioAtual = JSON.parse(localStorage.getItem('usuario') || 'null');

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer') || createToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}

async function apiRequest(endpoint, options = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `${API_URL}${endpoint}`;
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers
    };

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                showToast('Sessão expirada. Faça login novamente.', 'error');
                logout();
            }
            throw new Error(data.erro || data.message || 'Erro na requisição');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        showToast(error.message, 'error');
        throw error;
    }
}

async function fazerLogin(email, senha) {
    try {
        console.log('🔐 Tentando login:', email);

        const data = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, senha })
        });

        console.log('✅ Login bem-sucedido:', data);

        token = data.token;
        usuarioAtual = data.usuario;
        localStorage.setItem('token', token);
        localStorage.setItem('usuario', JSON.stringify(usuarioAtual));

        showToast('Login realizado com sucesso!', 'success');

        // ===== REDIRECIONAMENTO POR TIPO DE USUÁRIO =====
        if (usuarioAtual.tipo === 'professor') {
            window.location.href = '/dashboard-professor.html';
        } else if (usuarioAtual.tipo === 'pai') {
            window.location.href = '/dashboard-pai.html';
        } else if (usuarioAtual.tipo === 'admin') {
            window.location.href = '/dashboard-admin.html';
        } else if (usuarioAtual.tipo === 'aluno') {
            window.location.href = '/dashboard-aluno.html';
        } else {
            window.location.href = '/dashboard-professor.html';
        }
    } catch (error) {
        console.error('❌ Erro no login:', error);
        showToast('Erro: ' + error.message, 'error');
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    token = null;
    usuarioAtual = null;
    window.location.href = '/';
}

function verificarAuth() {
    if (!token || !usuarioAtual) {
        window.location.href = '/';
        return false;
    }
    return true;
}

function formatarData(data) {
    if (!data) return '-';
    const d = new Date(data);
    return d.toLocaleDateString('pt-PT');
}

function formatarDataHora(data) {
    if (!data) return '-';
    const d = new Date(data);
    return d.toLocaleString('pt-PT');
}

function exportarCSV() {
    const tabela = document.querySelector('#tabAlunos table');
    if (!tabela) return;

    let csv = '';
    const linhas = tabela.querySelectorAll('tr');
    linhas.forEach(linha => {
        const celulas = linha.querySelectorAll('td, th');
        const valores = Array.from(celulas).map(celula => {
            return `"${celula.textContent.trim().replace(/"/g, '""')}"`;
        });
        csv += valores.join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `alunos_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    showToast('CSV exportado com sucesso!', 'success');
}

// ===== FUNÇÃO DE DEMONSTRAÇÃO =====
function loginDemo(tipo) {
    const demoUsers = {
        professor: { email: 'professor@escola.com', senha: 'prof123' },
        pai: { email: 'pai@escola.com', senha: 'pai123' },
        admin: { email: 'admin@escola.com', senha: 'admin123' },
        aluno: { email: 'joao@aluno.com', senha: 'aluno123' }
    };

    const user = demoUsers[tipo];
    if (!user) {
        showToast('❌ Usuário não encontrado para: ' + tipo, 'error');
        return;
    }

    document.getElementById('email').value = user.email;
    document.getElementById('password').value = user.senha;
    document.getElementById('loginForm').dispatchEvent(new Event('submit'));
}

// ===== EVENTO DE LOGIN =====
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const senha = document.getElementById('password').value;
            fazerLogin(email, senha);
        });
    }
});

// ===== SISTEMA DE NOTIFICAÇÕES =====

async function carregarNotificacoes() {
    if (typeof token === 'undefined' || !token) return;

    const badge = document.getElementById('notifBadge');
    const lista = document.getElementById('listaNotificacoes');
    if (!badge || !lista) return; // Sino não existe nesta página

    try {
        const res = await fetch(`${API_URL}/notificacoes`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) return;

        const notificacoes = await res.json();
        const naoLidas = notificacoes.filter(n => n.lida === 0 || n.lida === false).length;

        if (naoLidas > 0) {
            badge.textContent = naoLidas;
            badge.style.display = 'block';
        } else {
            badge.style.display = 'none';
        }

        if (notificacoes.length === 0) {
            lista.innerHTML = '<div class="notif-empty">📭 Nenhuma notificação</div>';
            return;
        }

        lista.innerHTML = notificacoes.map(n => {
            const dataF = new Date(n.criado_em).toLocaleString('pt-PT', {
                day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
            });
            const naoLida = (n.lida === 0 || n.lida === false);
            return `
                <div class="notif-item ${naoLida ? 'nao-lida' : ''}" onclick="lerNotificacao(${n.id}, event)">
                    <h4>${n.titulo}</h4>
                    <p>${n.mensagem}</p>
                    <span class="data">${dataF}</span>
                </div>
            `;
        }).join('');

    } catch (error) {
        console.error('Erro ao carregar notificações:', error);
    }
}

function toggleNotificacoes(e) {
    e.stopPropagation();
    const dropdown = document.getElementById('notifDropdown');
    if (dropdown) {
        dropdown.style.display = (dropdown.style.display === 'block') ? 'none' : 'block';
    }
}

async function lerNotificacao(id, e) {
    if (e) e.stopPropagation();
    try {
        await fetch(`${API_URL}/notificacoes/${id}/lida`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        carregarNotificacoes();
    } catch (error) {
        console.error('Erro ao marcar notificação:', error);
    }
}

async function marcarTodasLidas(e) {
    e.stopPropagation();
    try {
        await fetch(`${API_URL}/notificacoes/todas/lidas`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        carregarNotificacoes();
    } catch (error) {
        console.error('Erro ao marcar todas:', error);
    }
}

// Fechar dropdown ao clicar fora
document.addEventListener('click', () => {
    const dropdown = document.getElementById('notifDropdown');
    if (dropdown) dropdown.style.display = 'none';
});

// Carregar ao abrir a página
document.addEventListener('DOMContentLoaded', () => {
    if (typeof token !== 'undefined' && token) carregarNotificacoes();
});

// Polling: verificar novas notificações a cada 30 segundos
setInterval(() => {
    if (typeof token !== 'undefined' && token) carregarNotificacoes();
}, 30000);