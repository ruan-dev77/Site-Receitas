// URL da sua API
const API_URL = 'https://api-receitas-pi.vercel.app/receitas/todas?page=1&limit=5';

// Lista global para armazenar os dados recebidos
let listaReceitasGlobal = [];

// 1. Função para carregar o arquivo HTML do modal
async function carregarModal() {
    try {
        const response = await fetch('modal.html');
        
        if (!response.ok) throw new Error("Não foi possível carregar o modal.html");

        const html = await response.text();
        document.getElementById('container-modal').innerHTML = html;
    } catch (erro) {
        console.error("Erro ao carregar componentes:", erro);
    }
}

// 2. Função para buscar receitas na API e criar os cards
async function carregarReceitas() {
    const container = document.getElementById('lista-receitas');

    try {
        const response = await fetch(API_URL);
        const dados = await response.json();
        
        // A API retorna { items: [...] }, então pegamos .items
        listaReceitasGlobal = dados.items || []; 

        container.innerHTML = ''; // Limpa o container

        listaReceitasGlobal.forEach(receita => {
            const cardHTML = `
                <div class="col">
                    <div class="card recipe-card h-100" onclick="abrirDetalhes(${receita.id})">
                        <img src="${receita.link_imagem}" 
                             class="card-img-top" 
                             alt="${receita.receita}"
                             onerror="this.src='https://placehold.co/600x400?text=Sem+Imagem'">
                        <div class="card-body">
                            <span>${receita.receita}</span>
                            <i class="bi bi-heart text-danger"></i>
                        </div>
                    </div>
                </div>
            `;
            container.innerHTML += cardHTML;
        });

    } catch (erro) {
        console.error("Erro ao buscar receitas:", erro);
        container.innerHTML = '<p class="text-center text-danger w-100">Erro ao conectar com a API.</p>';
    }
}

// 3. Função chamada ao clicar no card para preencher e abrir o modal
function abrirDetalhes(id) {
    // Encontra a receita clicada na memória
    const receita = listaReceitasGlobal.find(r => r.id === id);

    if (receita) {
        // Preenche textos e imagens
        document.getElementById('modal-titulo').innerText = receita.receita;
        document.getElementById('modal-img').src = receita.link_imagem;
        document.getElementById('modal-preparo').innerText = receita.modo_preparo;

        // Preenche a lista de ingredientes
        const listaUl = document.getElementById('modal-ingredientes');
        listaUl.innerHTML = ''; // Limpa lista anterior

        if (receita.ingredientes) {
            // Divide a string nas vírgulas
            const ingredientesArray = receita.ingredientes.split(',');
            
            ingredientesArray.forEach(item => {
                let li = document.createElement('li');
                li.className = 'list-group-item px-0 bg-transparent';
                li.innerHTML = `<i class="bi bi-check2-circle text-success me-2"></i> ${item.trim()}`;
                listaUl.appendChild(li);
            });
        }

        // Abre o Modal usando comando do Bootstrap
        const elementoModal = document.getElementById('modalReceita');
        const myModal = new bootstrap.Modal(elementoModal);
        myModal.show();
    }
}

// Inicialização: Carrega o Modal primeiro, depois as Receitas
document.addEventListener('DOMContentLoaded', async () => {
    await carregarModal();
    carregarReceitas();
});