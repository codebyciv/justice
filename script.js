document.addEventListener('DOMContentLoaded', function() {
    // Botão para mostrar as informações de IP
    const btnEntrar = document.getElementById('btn-entrar');
    const ipInfo = document.getElementById('ip-info');
    
    // Inicializar a contagem de IPs salvos
    const savedIPs = JSON.parse(localStorage.getItem('capturedIPs')) || [];
    updateSavedIPsCount(savedIPs.length);
    
    btnEntrar.addEventListener('click', function() {
        // Mostrar o painel de informações
        ipInfo.style.display = 'block';
        
        // Capturar e exibir as informações
        getIPInfo();
    });
    
    // Adicionar botão para visualizar IPs salvos
    const btnVerIPs = document.createElement('button');
    btnVerIPs.textContent = 'VER IPs SALVOS';
    btnVerIPs.className = 'btn-ver-ips';
    document.querySelector('.buttons').appendChild(btnVerIPs);
    
    btnVerIPs.addEventListener('click', function() {
        showSavedIPs();
    });
    
    // Função para obter informações do IP
    async function getIPInfo() {
        try {
            // Usando a API ipify para obter o IP do usuário
            const ipResponse = await fetch('https://api.ipify.org?format=json');
            const ipData = await ipResponse.json();
            const ip = ipData.ip;
            
            // Usando a API ipapi.co para obter informações detalhadas do IP
            const detailsResponse = await fetch(`https://ipapi.co/${ip}/json/`);
            const details = await detailsResponse.json();
            
            // Exibindo as informações na página
            document.getElementById('ip-address').textContent = ip;
            document.getElementById('location').textContent = `${details.city}, ${details.region}, ${details.country_name}`;
            document.getElementById('isp').textContent = details.org || 'Não disponível';
            
            // Obtendo informações do navegador e sistema operacional
            const userAgent = navigator.userAgent;
            const browser = getBrowserInfo(userAgent);
            const os = getOSInfo(userAgent);
            document.getElementById('browser').textContent = browser;
            document.getElementById('os').textContent = os;
            
            // Salvando as informações capturadas
            saveIPInfo({
                ip: ip,
                location: `${details.city}, ${details.region}, ${details.country_name}`,
                isp: details.org || 'Não disponível',
                browser: browser,
                os: os,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            console.error('Erro ao obter informações do IP:', error);
            document.getElementById('ip-address').textContent = 'Erro ao carregar';
            document.getElementById('location').textContent = 'Erro ao carregar';
            document.getElementById('isp').textContent = 'Erro ao carregar';
            document.getElementById('browser').textContent = 'Erro ao carregar';
            document.getElementById('os').textContent = 'Erro ao carregar';
        }
    }
    
    // Função para salvar as informações do IP
    function saveIPInfo(data) {
        // Recuperar dados existentes do localStorage ou inicializar um array vazio
        let savedIPs = JSON.parse(localStorage.getItem('capturedIPs')) || [];
        
        // Adicionar o novo IP capturado
        savedIPs.push(data);
        
        // Salvar de volta no localStorage
        localStorage.setItem('capturedIPs', JSON.stringify(savedIPs));
        
        console.log('IP salvo com sucesso:', data);
        
        // Atualizar a contagem de IPs salvos
        updateSavedIPsCount(savedIPs.length);
    }
    
    // Função para atualizar a contagem de IPs salvos
    function updateSavedIPsCount(count) {
        // Criar ou atualizar o elemento de contagem
        let countElement = document.getElementById('saved-count');
        if (!countElement) {
            countElement = document.createElement('div');
            countElement.id = 'saved-count';
            countElement.className = 'saved-count';
            document.querySelector('.content').appendChild(countElement);
        }
        countElement.textContent = `IPs salvos: ${count}`;
    }
    
    // Função para mostrar os IPs salvos
    function showSavedIPs() {
        const savedIPs = JSON.parse(localStorage.getItem('capturedIPs')) || [];
        
        // Esconder o painel de informações atual
        ipInfo.style.display = 'none';
        
        // Criar ou atualizar o painel de IPs salvos
        let savedIPsPanel = document.getElementById('saved-ips-panel');
        if (!savedIPsPanel) {
            savedIPsPanel = document.createElement('div');
            savedIPsPanel.id = 'saved-ips-panel';
            savedIPsPanel.className = 'ip-info';
            document.querySelector('.content').appendChild(savedIPsPanel);
        }
        
        // Limpar o conteúdo atual
        savedIPsPanel.innerHTML = '';
        
        // Adicionar título
        const title = document.createElement('h2');
        title.textContent = 'IPs SALVOS';
        savedIPsPanel.appendChild(title);
        
        if (savedIPs.length === 0) {
            const noData = document.createElement('p');
            noData.textContent = 'Nenhum IP salvo ainda.';
            savedIPsPanel.appendChild(noData);
        } else {
            // Criar uma tabela para os IPs
            savedIPs.forEach((data, index) => {
                const ipEntry = document.createElement('div');
                ipEntry.className = 'ip-entry';
                
                const header = document.createElement('h3');
                header.textContent = `Registro #${index + 1} - ${new Date(data.timestamp).toLocaleString()}`;
                ipEntry.appendChild(header);
                
                const ipInfo = document.createElement('div');
                ipInfo.innerHTML = `
                    <div class="info-row"><span class="label">IP:</span> <span class="value">${data.ip}</span></div>
                    <div class="info-row"><span class="label">LOCALIZAÇÃO:</span> <span class="value">${data.location}</span></div>
                    <div class="info-row"><span class="label">PROVEDOR:</span> <span class="value">${data.isp}</span></div>
                    <div class="info-row"><span class="label">NAVEGADOR:</span> <span class="value">${data.browser}</span></div>
                    <div class="info-row"><span class="label">SISTEMA:</span> <span class="value">${data.os}</span></div>
                `;
                ipEntry.appendChild(ipInfo);
                
                savedIPsPanel.appendChild(ipEntry);
            });
            
            // Botão para limpar todos os IPs salvos
            const clearButton = document.createElement('button');
            clearButton.textContent = 'LIMPAR TODOS';
            clearButton.className = 'btn-clear';
            clearButton.addEventListener('click', function() {
                localStorage.removeItem('capturedIPs');
                updateSavedIPsCount(0);
                showSavedIPs(); // Atualizar a visualização
            });
            savedIPsPanel.appendChild(clearButton);
        }
        
        // Botão para voltar
        const backButton = document.createElement('button');
        backButton.textContent = 'VOLTAR';
        backButton.className = 'btn-back';
        backButton.addEventListener('click', function() {
            savedIPsPanel.style.display = 'none';
            ipInfo.style.display = 'block';
        });
        savedIPsPanel.appendChild(backButton);
        
        // Mostrar o painel
        savedIPsPanel.style.display = 'block';
    }
        // Função para identificar o navegador
    function getBrowserInfo(userAgent) {
        if (userAgent.includes('Firefox')) {
            return 'Mozilla Firefox';
        } else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
            return 'Safari';
        } else if (userAgent.includes('Edg')) {
            return 'Microsoft Edge';
        } else if (userAgent.includes('MSIE') || userAgent.includes('Trident/')) {
            return 'Internet Explorer';
        } else if (userAgent.includes('Opera') || userAgent.includes('OPR')) {
            return 'Opera';
        } else {
            return 'Desconhecido';
        }
    }
    
    // Função para identificar o sistema operacional
    function getOSInfo(userAgent) {
        if (userAgent.includes('Windows NT 10.0')) {
            return 'Windows 10';
        } else if (userAgent.includes('Windows NT 6.3')) {
            return 'Windows 8.1';
        } else if (userAgent.includes('Windows NT 6.2')) {
            return 'Windows 8';
        } else if (userAgent.includes('Windows NT 6.1')) {
            return 'Windows 7';
        } else if (userAgent.includes('Mac OS X')) {
            return 'macOS';
        } else if (userAgent.includes('Linux')) {
            return 'Linux';
        } else if (userAgent.includes('Android')) {
            return 'Android';
        } else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) {
            return 'iOS';
        } else {
            return 'Desconhecido';
        }
    }
});