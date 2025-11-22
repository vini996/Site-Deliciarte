document.addEventListener('DOMContentLoaded', () => {
    const mainContent = document.getElementById('main-content');
    const searchInput = document.querySelector('header input[type="text"]');
    const searchButton = document.getElementById('iniciarbusca');
    let allArticles = [];
    let allGalleryItems = [];

    // --- LÓGICA DE ANIMAÇÃO ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });

    const animateElements = (selector) => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => observer.observe(el));
    };

    // Função para renderizar os artigos na tela
    const renderArticles = (articles) => {
        mainContent.innerHTML = '';
        if (!articles || articles.length === 0) {
            mainContent.innerHTML = '<p>Nenhum resultado encontrado.</p>';
            return;
        }

        let htmlContent = '';
        articles.forEach((articleData, index) => {
            if (index === 0) {
                htmlContent += `<h2>${articleData.title}</h2>`;
            } else {
                htmlContent += `<h3>${articleData.title}</h3>`;
            }
            htmlContent += `<p>${articleData.content}</p>`;
        });

        mainContent.innerHTML = htmlContent;
        animateElements('main h2, main h3, main p');
    };

    // Função para renderizar a galeria com carrossel vertical
    const renderGallery = (galleryItems) => {
        const galleryContainer = document.getElementById('gallery-container');
        if (!galleryContainer || !galleryItems || galleryItems.length === 0) return;

        console.log('Total de imagens carregadas:', galleryItems.length);

        let galleryHTML = '<h2>Nossas Criações</h2>';
        galleryHTML += '<div class="carousel-container">';
        galleryHTML += '<div class="carousel-track">';

        // Triplica as imagens para criar efeito mais suave e infinito
        const triplicatedItems = [...galleryItems, ...galleryItems, ...galleryItems];
        
        triplicatedItems.forEach((item, index) => {
            const altText = item.alt || 'Criação Deliciarte';
            galleryHTML += `
                <div class="carousel-item">
                    <img src="${item.src}" alt="${altText}" loading="lazy">
                </div>
            `;
        });

        galleryHTML += '</div></div>';
        galleryContainer.innerHTML = galleryHTML;
        
        console.log('Total de itens no carrossel (triplicado):', triplicatedItems.length);
        
        // Inicia o carrossel
        startCarousel();
    };

    // Função para iniciar o carrossel vertical
    const startCarousel = () => {
        const track = document.querySelector('.carousel-track');
        if (!track) return;

        let position = 0;
        const speed = 0.5; // Velocidade do scroll (pixels por frame)
        const items = document.querySelectorAll('.carousel-item');
        
        if (items.length === 0) return;

        // Calcula a altura de um conjunto de imagens
        const itemHeight = items[0].offsetHeight + 20; // 20px é o gap
        const halfHeight = itemHeight * (items.length / 2);

        const animate = () => {
            position += speed;

            // Quando rolar metade das imagens, reseta para criar loop infinito
            if (position >= halfHeight) {
                position = 0;
            }

            track.style.transform = `translateY(-${position}px)`;
            requestAnimationFrame(animate);
        };

        animate();

        // Pausa ao passar o mouse
        track.addEventListener('mouseenter', () => {
            track.style.animationPlayState = 'paused';
        });

        track.addEventListener('mouseleave', () => {
            track.style.animationPlayState = 'running';
        });
    };

    // Carrega todo o conteúdo do data.json
    const loadContent = async () => {
        try {
            const response = await fetch('data.json');
            const data = await response.json();
            allArticles = data.articles || [];
            allGalleryItems = data.gallery || [];
            renderArticles(allArticles);
            renderGallery(allGalleryItems);
        } catch (error) {
            console.error('Erro ao carregar o conteúdo:', error);
            mainContent.innerHTML = '<p>Ocorreu um erro ao carregar o conteúdo.</p>';
        }
    };

    // Normaliza o texto para busca
    const normalizeText = (text) => {
        return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    };

    // Função de busca
    const handleSearch = () => {
        const searchTerm = normalizeText(searchInput.value.trim());
        const galleryContainer = document.getElementById('gallery-container');

        if (searchTerm === '') {
            renderArticles(allArticles);
            renderGallery(allGalleryItems);
            return;
        }

        const filteredArticles = allArticles.filter(article => {
            const normalizedTitle = normalizeText(article.title);
            const normalizedContent = normalizeText(article.content.replace(/<[^>]*>/g, ' '));
            return normalizedTitle.includes(searchTerm) || normalizedContent.includes(searchTerm);
        });

        if (galleryContainer) {
            galleryContainer.innerHTML = '';
        }
        renderArticles(filteredArticles);
    };

    // Adiciona os eventos
    searchButton.addEventListener('click', handleSearch);
    searchInput.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            handleSearch();
        }
    });

    // Carrega o conteúdo inicial
    loadContent();
});