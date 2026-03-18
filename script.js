const balanceEl = document.getElementById('balance');
const descriptionInp = document.getElementById('description');
const amountInp = document.getElementById('amount');
const typeSel = document.getElementById('type-select');
const addBtn = document.getElementById('add-btn');
const listUl = document.getElementById('transaction-list');

const viewAllBtn = document.getElementById('view-all-btn');
const modal = document.getElementById('full-history-modal');
const closeModal = document.getElementById('close-modal');
const fullListUl = document.getElementById('full-transaction-list');

const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const closeSettings = document.getElementById('close-settings');
const resetBtn = document.getElementById('reset-btn');

let transactions = JSON.parse(localStorage.getItem('ecoTrackData')) || [];

function updateUI() {
    listUl.innerHTML = '';
    fullListUl.innerHTML = '';
    let total = 0;

    transactions.forEach(t => {
        total += (t.type === 'plus' ? t.amount : -t.amount);
    });

    const reversed = [...transactions].reverse();

    reversed.slice(0, 10).forEach((t, i) => {
        listUl.appendChild(createItem(t, transactions.length - 1 - i));
    });

    reversed.forEach((t, i) => {
        fullListUl.appendChild(createItem(t, transactions.length - 1 - i));
    });

    balanceEl.innerText = `${total.toFixed(2)} €`;
    localStorage.setItem('ecoTrackData', JSON.stringify(transactions));
}

function createItem(t, index) {
    const isPlus = t.type === 'plus';
    const li = document.createElement('li');
    li.className = `transaction ${isPlus ? 'plus' : 'minus'}`;
    li.onclick = () => {
        if(confirm("Supprimer cette opération ?")) {
            transactions.splice(index, 1);
            updateUI();
        }
    };
    
    // Si la date n'existe pas (anciennes données), on en crée une par défaut
    const displayDate = t.date || "Date inconnue";

    li.innerHTML = `
        <div class="item-info">
            <span class="title">${t.desc}</span>
            <span class="date">${displayDate}</span>
        </div>
        <span class="item-amount">${isPlus ? '+' : '-'}${t.amount.toFixed(2)} €</span>
    `;
    return li;
}

addBtn.onclick = () => {
    const desc = descriptionInp.value;
    const amount = parseFloat(amountInp.value);
    
    if (!desc || isNaN(amount)) return alert("Veuillez remplir les champs.");

    // Génération de la date avec jour, mois court, année et heure:minutes
    const now = new Date();
    const dateFormatted = now.toLocaleDateString('fr-FR', {
        day: 'numeric', 
        month: 'short', 
        year: 'numeric'
    });
    const timeFormatted = now.toLocaleTimeString('fr-FR', {
        hour: '2-digit', 
        minute: '2-digit'
    });

    transactions.push({
        desc, 
        amount, 
        type: typeSel.value,
        date: `${dateFormatted} à ${timeFormatted}`
    });

    descriptionInp.value = '';
    amountInp.value = '';
    updateUI();
};

viewAllBtn.onclick = () => modal.style.display = 'block';
closeModal.onclick = () => modal.style.display = 'none';
settingsBtn.onclick = () => settingsModal.style.display = 'block';
closeSettings.onclick = () => settingsModal.style.display = 'none';

resetBtn.onclick = () => {
    if(confirm("Voulez-vous vraiment tout effacer ?")) {
        transactions = [];
        localStorage.removeItem('ecoTrackData');
        updateUI();
        settingsModal.style.display = 'none';
    }
};

updateUI();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js')
    .then(() => console.log("PWA Ready"))
    .catch((err) => console.log("PWA Error", err));
}