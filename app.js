(() => {
    'use strict';

    const prixKiloInput = document.getElementById('prixKilo');
    const masseInput = document.getElementById('masse');
    const resultatEl = document.getElementById('resultat');
    const resultCard = document.getElementById('resultCard');
    const btnAjouter = document.getElementById('btnAjouter');
    const btnEffacer = document.getElementById('btnEffacer');
    const historySection = document.getElementById('historySection');
    const historyList = document.getElementById('historyList');
    const totalPrixEl = document.getElementById('totalPrix');
    const btnViderListe = document.getElementById('btnViderListe');

    let arrondi = 0.01;
    let items = [];

    // Arrondi buttons
    document.querySelectorAll('.arrondi-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelector('.arrondi-btn.active').classList.remove('active');
            btn.classList.add('active');
            arrondi = parseFloat(btn.dataset.arrondi);
            calculer();
        });
    });

    function arrondirPrix(prix) {
        if (arrondi <= 0.01) return Math.round(prix * 100) / 100;
        return Math.ceil(prix / arrondi) * arrondi;
    }

    function calculer() {
        const prixKilo = parseFloat(prixKiloInput.value);
        const masse = parseFloat(masseInput.value);

        if (isNaN(prixKilo) || isNaN(masse) || prixKilo <= 0 || masse <= 0) {
            resultatEl.textContent = '—';
            resultCard.classList.remove('has-value');
            btnAjouter.disabled = true;
            return;
        }

        const prix = arrondirPrix((prixKilo * masse) / 1000);
        resultatEl.textContent = prix.toFixed(2) + ' €';
        resultCard.classList.add('has-value');
        btnAjouter.disabled = false;
    }

    prixKiloInput.addEventListener('input', calculer);
    masseInput.addEventListener('input', calculer);

    // Ajouter à la liste
    btnAjouter.addEventListener('click', () => {
        const prixKilo = parseFloat(prixKiloInput.value);
        const masse = parseFloat(masseInput.value);
        if (isNaN(prixKilo) || isNaN(masse) || prixKilo <= 0 || masse <= 0) return;

        const prix = arrondirPrix((prixKilo * masse) / 1000);
        items.push({ prixKilo, masse, prix, id: Date.now() });

        masseInput.value = '';
        resultatEl.textContent = '—';
        resultCard.classList.remove('has-value');
        btnAjouter.disabled = true;
        masseInput.focus();

        renderHistory();
    });

    // Effacer les champs
    btnEffacer.addEventListener('click', () => {
        prixKiloInput.value = '';
        masseInput.value = '';
        resultatEl.textContent = '—';
        resultCard.classList.remove('has-value');
        btnAjouter.disabled = true;
        prixKiloInput.focus();
    });

    // Vider la liste
    btnViderListe.addEventListener('click', () => {
        items = [];
        renderHistory();
    });

    function renderHistory() {
        if (items.length === 0) {
            historySection.style.display = 'none';
            return;
        }

        historySection.style.display = 'block';
        historyList.innerHTML = '';

        items.forEach((item, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="item-info">
                    <span class="item-detail">${item.masse}g @ ${item.prixKilo.toFixed(2)}€/kg</span>
                </div>
                <div class="item-actions">
                    <span class="item-price">${item.prix.toFixed(2)} €</span>
                    <button class="btn-delete" data-index="${index}" aria-label="Supprimer">&times;</button>
                </div>
            `;
            historyList.appendChild(li);
        });

        // Delete buttons
        historyList.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                items.splice(parseInt(btn.dataset.index), 1);
                renderHistory();
            });
        });

        const total = items.reduce((sum, item) => sum + item.prix, 0);
        totalPrixEl.textContent = total.toFixed(2) + ' €';
    }

    // Register service worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(() => {});
    }
})();
