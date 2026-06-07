
 //le localstorage 
  const CLE_STORAGE = 'sunu_idees';

  function chargerIdees() {
    const data = localStorage.getItem(CLE_STORAGE);// Récupère les données du localStorage
    return data ? JSON.parse(data) : []; // Si des données existent, les parse en objet JavaScript, sinon retourne un tableau vide
  }

  function sauvegarderIdees(idees) {
    localStorage.setItem(CLE_STORAGE, JSON.stringify(idees)); // Convertit le tableau d'idées en chaîne JSON et le stocke dans le localStorage
  }


  //  CORRESPONDANCES CATÉGORIES → COULEURS
 
  const CATEGORIES = {
    'Pédagogie'             : { classe: 'pedagogie',  icone: '📚' },
    'Événement'             : { classe: 'evenement',  icone: '🎉' },
    'Vie de campus'         : { classe: 'campus',     icone: '🏫' },
    'Amélioration technique': { classe: 'technique',  icone: '⚙️' },
  };


  //  RENDU DU MUR D'IDÉES

  function afficherIdees(filtre = '') { 
    const mur = document.getElementById('mur-idees'); 
    const emptyState = document.getElementById('empty-state');
    const idees = chargerIdees(); 

    const filtrees = filtre 
      ? idees.filter(i =>
          i.titre.toLowerCase().includes(filtre.toLowerCase()) || 
          i.description.toLowerCase().includes(filtre.toLowerCase()) ||
          i.categorie.toLowerCase().includes(filtre.toLowerCase())
        )
      : idees; // Si un filtre est fourni, on filtre les idées en vérifiant si le titre, la description ou la catégorie contiennent le texte du filtre (en ignorant la casse). Sinon, on affiche toutes les idées.

    mur.innerHTML = '';  

    if (filtrees.length === 0) { // Si aucune idée ne correspond au filtre, on affiche l'état vide
      emptyState.classList.remove('d-none'); 
    } else {
      emptyState.classList.add('d-none'); // Sinon, on affiche les idées filtrées
      filtrees.forEach(idee => {
        const col = document.createElement('div');
        col.className = 'col-12 col-md-6';
        col.innerHTML = creerCarteHTML(idee);
        mur.appendChild(col);
      });
    }

    document.getElementById('compteur').textContent = idees.length; 
  }

  function creerCarteHTML(idee) {
    const cat = CATEGORIES[idee.categorie] || { classe: 'pedagogie', icone: '💡' }; 
    const date = new Date(idee.date).toLocaleDateString('fr-FR', { 
      day: '2-digit', month: 'short', year: 'numeric'
    });
    return `
      <div class="card card-idea shadow-sm h-100 cat-${cat.classe}" data-id="${idee.id}">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <span class="badge bg-${cat.classe} badge-cat">${cat.icone} ${idee.categorie}</span>
            <small class="text-muted">${date}</small>
          </div>
          <h6 class="card-title fw-bold">${escapeHTML(idee.titre)}</h6>
          <p class="card-text text-muted small">${escapeHTML(idee.description)}</p>
        </div>
        <div class="card-footer bg-transparent d-flex gap-2 justify-content-end">
          <button class="btn btn-sm btn-outline-secondary btn-editer" data-id="${idee.id}">
            <i class="bi bi-pencil"></i> Éditer
          </button>
          <button class="btn btn-sm btn-outline-danger btn-supprimer" data-id="${idee.id}">
            <i class="bi bi-trash"></i> Supprimer
          </button>
        </div>
      </div>
    `;
  }

  // Fonction pour échapper les caractères spéciaux et éviter les injections HTML
  function escapeHTML(str) { 
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  
  //  Creation  – Soumettre une idée

  document.getElementById('btn-soumettre').addEventListener('click', function () {
    const titre       = document.getElementById('input-titre').value.trim();
    const categorie   = document.getElementById('input-categorie').value;
    const description = document.getElementById('input-description').value.trim();
    const alerte      = document.getElementById('form-alerte');

    if (!titre || !categorie || !description) {
      alerte.textContent = 'Veuillez remplir tous les champs obligatoires.';
      alerte.classList.remove('d-none'); 
      return;
    }

    alerte.classList.add('d-none'); 

    const nouvelleIdee = {
      id: Date.now().toString(),
      titre,
      categorie,
      description,
      date: new Date().toISOString()
    };

    const idees = chargerIdees();
    idees.unshift(nouvelleIdee);
    sauvegarderIdees(idees);

    // Réinitialiser le formulaire
    document.getElementById('input-titre').value = '';
    document.getElementById('input-categorie').value = '';
    document.getElementById('input-description').value = '';

    afficherIdees();
  });


  //   Supprimer une idée (délégation)
 
  document.getElementById('mur-idees').addEventListener('click', function (e) {
    // SUPPRIMER
    const btnSupp = e.target.closest('.btn-supprimer');
    if (btnSupp) { 
      if (!confirm('Voulez-vous vraiment supprimer cette idée définitivement ?')) return;
      const id = btnSupp.dataset.id; 
      let idees = chargerIdees();
      idees = idees.filter(i => i.id !== id);// On filtre les idées pour ne garder que celles dont l'id est différent de celui à supprimer
      sauvegarderIdees(idees);
      afficherIdees(document.getElementById('input-recherche').value.trim());
      return;
    }

    // ÉDITER → ouvrir modal
    const btnEdit = e.target.closest('.btn-editer'); 
    if (btnEdit) {
      const id = btnEdit.dataset.id;
      const idees = chargerIdees();
      const idee = idees.find(i => i.id === id);// Trouve l'idée correspondante à l'id du bouton cliqué
      if (!idee) return;

      document.getElementById('edit-id').value = idee.id;
      document.getElementById('edit-titre').value = idee.titre;
      document.getElementById('edit-description').value = idee.description;

      const modal = new bootstrap.Modal(document.getElementById('modalEdit')); // Initialise le modal Bootstrap
      modal.show();//² Affiche le modal pour éditer l'idée
    }
  });

 
// Sauvegarder les modifications
  
  document.getElementById('btn-sauvegarder').addEventListener('click', function () {
    const id          = document.getElementById('edit-id').value;
    const titre       = document.getElementById('edit-titre').value.trim();
    const description = document.getElementById('edit-description').value.trim();

    if (!titre || !description) {
      alert('Le titre et la description ne peuvent pas être vides.');
      return;
    }

    const idees = chargerIdees();
    const index = idees.findIndex(i => i.id === id); //findIndex pour trouver l'index de l'idée à modifier
    if (index !== -1) { 
      idees[index].titre = titre; 
      idees[index].description = description;
      sauvegarderIdees(idees);
    }

    bootstrap.Modal.getInstance(document.getElementById('modalEdit')).hide(); // Ferme le modal après la sauvegarde
    afficherIdees(document.getElementById('input-recherche').value.trim());
  });

 
  //  RECHERCHE EN TEMPS RÉEL

  document.getElementById('input-recherche').addEventListener('input', function () {
    afficherIdees(this.value.trim());
  });

  
  //  INITIALISATION

  afficherIdees();