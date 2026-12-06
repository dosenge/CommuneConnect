/* ==========================================
   GESTION DES DEMANDES - RECHERCHE ET FILTRES
========================================== */

document.addEventListener('DOMContentLoaded', function () {
    const searchInput = document.getElementById('searchDemande');
    const filterStatut = document.getElementById('filterStatut');
    const filterDocument = document.getElementById('filterDocument');
    const resetButton = document.getElementById('resetFilters');

    const table = document.getElementById('demandesTable');
    const countElement = document.getElementById('demandesCount');
    const emptyMessage = document.getElementById('noDemandesResult');

    // Vérifier que les éléments existent sur la page
    if (!searchInput || !filterStatut || !filterDocument || !table) {
        return;
    }

    const rows = Array.from(table.querySelectorAll('tbody tr'));

    // Fonction de filtrage
    function filtrerDemandes() {
        const recherche = searchInput.value.toLowerCase().trim();
        const statut = filterStatut.value;
        const document = filterDocument.value;

        let nombreVisible = 0;

        rows.forEach(function (row) {
            const contenu = row.textContent.toLowerCase();

            const statutDemande = row.dataset.statut;
            const documentDemande = row.dataset.document;

            const correspondRecherche = contenu.includes(recherche);

            const correspondStatut = statut === '' || statutDemande === statut;

            const correspondDocument =
                document === '' || documentDemande === document;

            const afficher =
                correspondRecherche && correspondStatut && correspondDocument;

            row.style.display = afficher ? '' : 'none';

            if (afficher) {
                nombreVisible++;
            }
        });

        // Actualiser le nombre de demandes
        countElement.textContent = nombreVisible;

        // Afficher ou masquer le message
        emptyMessage.hidden = nombreVisible !== 0;
    }

    // Écouter les changements
    searchInput.addEventListener('input', filtrerDemandes);

    filterStatut.addEventListener('change', filtrerDemandes);

    filterDocument.addEventListener('change', filtrerDemandes);

    // Réinitialiser les filtres
    resetButton.addEventListener('click', function () {
        searchInput.value = '';
        filterStatut.value = '';
        filterDocument.value = '';

        filtrerDemandes();
    });

    // Initialisation
    filtrerDemandes();
});

/* ==========================================
   DETAILS DEMANDE - DECISIONS ADMINISTRATIVES
========================================== */

document.addEventListener('DOMContentLoaded', function () {
    const btnProcessing = document.getElementById('btnProcessing');
    const btnReject = document.getElementById('btnReject');
    const btnApprove = document.getElementById('btnApprove');

    const overlay = document.getElementById('adminConfirmOverlay');
    const confirmIcon = document.getElementById('adminConfirmIcon');
    const confirmTitle = document.getElementById('adminConfirmTitle');
    const confirmMessage = document.getElementById('adminConfirmMessage');

    const confirmCancel = document.getElementById('adminConfirmCancel');
    const confirmAction = document.getElementById('adminConfirmAction');

    const commentInput = document.getElementById('adminDecisionComment');
    const toast = document.getElementById('adminToast');

    // Vérifier si nous sommes sur la page des détails
    if (!btnProcessing || !btnReject || !btnApprove || !overlay) {
        return;
    }

    let actionEnCours = null;
    let toastTimer = null;

    /* ==========================================
       AFFICHER LA FENETRE DE CONFIRMATION
    ========================================== */

    function ouvrirConfirmation(action) {
        actionEnCours = action;

        if (action === 'processing') {
            confirmIcon.textContent = '⏳';
            confirmTitle.textContent = 'Mettre en traitement ?';

            confirmMessage.textContent =
                'Voulez-vous vraiment mettre cette demande en traitement ?';

            confirmAction.textContent = 'Confirmer';

            confirmAction.style.background = '#2563eb';
        } else if (action === 'reject') {
            const motif = commentInput.value.trim();

            if (motif === '') {
                afficherToast('Veuillez renseigner le motif du rejet.');

                commentInput.focus();

                return;
            }

            confirmIcon.textContent = '❌';
            confirmTitle.textContent = 'Rejeter la demande ?';

            confirmMessage.textContent =
                'Êtes-vous sûr de vouloir rejeter cette demande ? Cette décision sera enregistrée avec le motif fourni.';

            confirmAction.textContent = 'Confirmer le rejet';

            confirmAction.style.background = '#dc2626';
        } else if (action === 'approve') {
            confirmIcon.textContent = '✅';
            confirmTitle.textContent = 'Approuver la demande ?';

            confirmMessage.textContent =
                'Voulez-vous confirmer l’approbation de cette demande ?';

            confirmAction.textContent = 'Approuver';

            confirmAction.style.background = '#16a34a';
        }

        overlay.classList.add('show');
    }

    /* ==========================================
       FERMER LA FENETRE
    ========================================== */

    function fermerConfirmation() {
        overlay.classList.remove('show');

        actionEnCours = null;
    }

    /* ==========================================
       MODIFIER LE STATUT
    ========================================== */

    function modifierStatut(nouveauStatut, classeStatut) {
        const badges = document.querySelectorAll('.status-badge');

        badges.forEach(function (badge) {
            badge.classList.remove(
                'pending',
                'processing',
                'approved',
                'rejected'
            );

            badge.classList.add(classeStatut);

            badge.textContent = nouveauStatut;
        });

        // Mettre à jour l'historique visuel
        const timelineItems = document.querySelectorAll('.admin-timeline-item');

        timelineItems.forEach(function (item) {
            item.classList.remove('completed', 'current');
        });

        if (nouveauStatut === 'En traitement') {
            if (timelineItems[0]) {
                timelineItems[0].classList.add('completed');
            }

            if (timelineItems[1]) {
                timelineItems[1].classList.add('completed');
            }

            if (timelineItems[2]) {
                timelineItems[2].classList.add('current');
            }
        } else if (nouveauStatut === 'Approuvée') {
            timelineItems.forEach(function (item) {
                item.classList.add('completed');
            });
        } else if (nouveauStatut === 'Rejetée') {
            if (timelineItems[0]) {
                timelineItems[0].classList.add('completed');
            }

            if (timelineItems[1]) {
                timelineItems[1].classList.add('completed');
            }

            if (timelineItems[2]) {
                timelineItems[2].classList.add('current');
            }
        }
    }

    /* ==========================================
       AFFICHER UN MESSAGE
    ========================================== */

    function afficherToast(message) {
        toast.textContent = message;

        toast.classList.add('show');

        clearTimeout(toastTimer);

        toastTimer = setTimeout(function () {
            toast.classList.remove('show');
        }, 3500);
    }

    /* ==========================================
       EXECUTER L'ACTION
    ========================================== */

    function executerAction() {
        if (!actionEnCours) {
            return;
        }

        if (actionEnCours === 'processing') {
            modifierStatut('En traitement', 'processing');

            afficherToast('La demande est maintenant en traitement.');
        } else if (actionEnCours === 'approve') {
            modifierStatut('Approuvée', 'approved');

            afficherToast('La demande a été approuvée avec succès.');
        } else if (actionEnCours === 'reject') {
            modifierStatut('Rejetée', 'rejected');

            afficherToast('La demande a été rejetée.');
        }

        fermerConfirmation();
    }

    /* ==========================================
       EVENEMENTS DES BOUTONS
    ========================================== */

    btnProcessing.addEventListener('click', function () {
        ouvrirConfirmation('processing');
    });

    btnReject.addEventListener('click', function () {
        ouvrirConfirmation('reject');
    });

    btnApprove.addEventListener('click', function () {
        ouvrirConfirmation('approve');
    });

    confirmAction.addEventListener('click', function () {
        executerAction();
    });

    confirmCancel.addEventListener('click', function () {
        fermerConfirmation();
    });

    // Fermer en cliquant à l'extérieur
    overlay.addEventListener('click', function (event) {
        if (event.target === overlay) {
            fermerConfirmation();
        }
    });

    // Fermer avec la touche Escape
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            fermerConfirmation();
        }
    });
});

/* =========================================
   GESTION DES DOCUMENTS
========================================= */

// ========================================
// DOCUMENTS - RECHERCHE ET FILTRAGE DYNAMIQUE
// ========================================

document.addEventListener('DOMContentLoaded', function () {
    const searchInput = document.getElementById('searchDocument');
    const statusFilter = document.getElementById('filterDocumentStatus');
    const resetButton = document.getElementById('resetDocumentFilters');
    const documentsTable = document.getElementById('documentsTable');
    const documentsCount = document.getElementById('documentsCount');
    const emptyMessage = document.getElementById('noDocumentsResult');

    // Vérifier que nous sommes sur la page de gestion des documents
    if (!documentsTable || !searchInput || !statusFilter) {
        return;
    }

    // Fonction de recherche et de filtrage
    function filterDocuments() {
        const searchValue = searchInput.value.toLowerCase().trim();
        const selectedStatus = statusFilter.value;

        // Récupérer les lignes actuelles à chaque filtrage
        const rows = Array.from(
            documentsTable.querySelectorAll('#documentsBody tr')
        );

        let visibleCount = 0;

        rows.forEach(function (row) {
            const rowText = row.textContent.toLowerCase();
            const rowStatus = row.dataset.status;

            // Recherche par référence, nom ou catégorie
            const matchesSearch = rowText.includes(searchValue);

            // Filtrage par statut
            const matchesStatus =
                selectedStatus === '' || rowStatus === selectedStatus;

            const isVisible = matchesSearch && matchesStatus;

            row.style.display = isVisible ? '' : 'none';

            if (isVisible) {
                visibleCount++;
            }
        });

        // Actualiser le compteur
        if (documentsCount) {
            documentsCount.textContent = visibleCount;
        }

        // Afficher le message si aucun résultat
        if (emptyMessage) {
            emptyMessage.hidden = visibleCount !== 0;
            emptyMessage.textContent =
                'Aucun document ne correspond à votre recherche.';
        }

        console.log('Documents visibles après filtrage :', visibleCount);
    }

    // Recherche en temps réel
    searchInput.addEventListener('input', filterDocuments);

    // Filtrage par statut
    statusFilter.addEventListener('change', filterDocuments);

    // Réinitialisation des filtres
    if (resetButton) {
        resetButton.addEventListener('click', function () {
            searchInput.value = '';
            statusFilter.value = '';

            filterDocuments();
        });
    }

    // Fonction accessible pour actualiser les filtres
    window.filterDocuments = filterDocuments;

    console.log('Filtres dynamiques initialisés.');
});

/* =========================================
   AJOUT ET MODIFICATION DES DOCUMENTS
========================================= */

document.addEventListener('DOMContentLoaded', function () {
    const addButton = document.querySelector('.add-document-button');
    const table = document.getElementById('documentsTable');

    if (!table || !addButton) return;

    const tbody = table.querySelector('tbody');

    // Création de la fenêtre
    function openDocumentModal(row = null) {
        const isEditing = row !== null;

        const reference = isEditing ? row.cells[0].textContent : '';

        const name = isEditing ? row.cells[1].textContent : '';

        const category = isEditing ? row.cells[2].textContent : '';

        const fee = isEditing
            ? row.cells[3].textContent.replace(/\s/g, '')
            : '';

        const status = isEditing ? row.dataset.status : 'actif';

        const modal = document.createElement('div');
        modal.className = 'document-modal';

        modal.innerHTML = `
            <div class="document-modal-content">

                <h2>${isEditing ? 'Modifier le document' : 'Ajouter un document'}</h2>

                <form id="documentForm">

                    <label>
                        Nom du document
                        <input type="text" id="documentName"
                        value="${name}" required>
                    </label>

                    <label>
                        Catégorie
                        <input type="text" id="documentCategory"
                        value="${category}" required>
                    </label>

                    <label>
                        Frais (FC)
                        <input type="number" id="documentFee"
                        value="${fee}" min="0" required>
                    </label>

                    <label>
                        Statut
                        <select id="documentStatus">
                            <option value="actif"
                                ${status === 'actif' ? 'selected' : ''}>
                                Actif
                            </option>

                            <option value="desactive"
                                ${status === 'desactive' ? 'selected' : ''}>
                                Désactivé
                            </option>
                        </select>
                    </label>

                    <div class="document-modal-actions">

                        <button type="submit" class="document-save-button">
                            Enregistrer
                        </button>

                        <button type="button" class="document-cancel-button">
                            Annuler
                        </button>

                    </div>

                </form>

            </div>
        `;

        document.body.appendChild(modal);

        // Fermer la fenêtre
        modal
            .querySelector('.document-cancel-button')
            .addEventListener('click', function () {
                modal.remove();
            });

        // Enregistrer
        // Enregistrer dans MySQL

        // Enregistrer dans MySQL
        modal
            .querySelector('#documentForm')
            .addEventListener('submit', async function (event) {
                event.preventDefault();

                const newName = modal
                    .querySelector('#documentName')
                    .value.trim();

                const newCategory = modal
                    .querySelector('#documentCategory')
                    .value.trim();

                const newFee = Number(
                    modal.querySelector('#documentFee').value
                );

                const newStatus = modal.querySelector('#documentStatus').value;

                if (
                    !newName ||
                    !newCategory ||
                    !Number.isFinite(newFee) ||
                    newFee < 0
                ) {
                    alert('Veuillez vérifier les informations saisies.');
                    return;
                }

                const formData = new FormData();

                formData.append('nom', newName);
                formData.append('categorie', newCategory);
                formData.append('frais', newFee);
                formData.append('statut', newStatus);

                try {
                    let url = '';

                    if (isEditing) {
                        formData.append('id', row.dataset.id);
                        formData.append(
                            'reference_document',
                            row.cells[0].textContent.trim()
                        );

                        url = '../../backend/documents/modifier.php';
                    } else {
                        const newReference =
                            'DOC-' + String(Date.now()).slice(-6);

                        formData.append('reference_document', newReference);

                        url = '../../backend/documents/ajouter.php';
                    }

                    const response = await fetch(url, {
                        method: 'POST',
                        body: formData,
                    });

                    const data = await response.json();

                    if (!data.success) {
                        alert(
                            data.message || 'Erreur lors de l’enregistrement.'
                        );
                        return;
                    }

                    modal.remove();

                    await chargerDocuments();

                    alert(
                        isEditing
                            ? 'Document modifié avec succès dans MySQL.'
                            : 'Document ajouté avec succès dans MySQL.'
                    );
                } catch (error) {
                    console.error('Erreur :', error);
                    alert('Impossible de contacter le serveur.');
                }
            });
    }

    // Ajouter un document
    addButton.addEventListener('click', function () {
        openDocumentModal();
    });

    // Modifier un document
    tbody.addEventListener('click', function (event) {
        const button = event.target.closest('.document-edit-button');

        if (!button) return;

        const row = button.closest('tr');

        openDocumentModal(row);
    });
});

/* =========================================
   PARAMETRES ADMINISTRATEUR
========================================= */

document.addEventListener('DOMContentLoaded', function () {
    // 1. Informations de la plateforme

    const platformForm = document.getElementById('platformSettingsForm');

    if (platformForm) {
        platformForm.addEventListener('submit', function (event) {
            event.preventDefault();

            const platformName = document
                .getElementById('platformName')
                .value.trim();

            const platformEmail = document
                .getElementById('platformEmail')
                .value.trim();

            if (!platformName || !platformEmail) {
                alert('Veuillez remplir les champs obligatoires.');
                return;
            }

            alert('Les informations de la plateforme ont été mises à jour.');
        });
    }

    // 2. Informations du compte administrateur

    const accountForm = document.getElementById('adminAccountForm');

    if (accountForm) {
        accountForm.addEventListener('submit', function (event) {
            event.preventDefault();

            const adminName = document.getElementById('adminName').value.trim();

            const adminEmail = document
                .getElementById('adminEmail')
                .value.trim();

            if (!adminName || !adminEmail) {
                alert('Veuillez remplir tous les champs.');
                return;
            }

            alert(
                'Les informations du compte administrateur ont été mises à jour.'
            );
        });
    }

    // 3. Modification du mot de passe

    const passwordForm = document.getElementById('adminPasswordForm');

    if (passwordForm) {
        passwordForm.addEventListener('submit', function (event) {
            event.preventDefault();

            const currentPassword =
                document.getElementById('currentPassword').value;

            const newPassword = document.getElementById('newPassword').value;

            const confirmPassword =
                document.getElementById('confirmPassword').value;

            if (
                currentPassword.trim() === '' ||
                newPassword.trim() === '' ||
                confirmPassword.trim() === ''
            ) {
                alert('Veuillez remplir tous les champs.');
                return;
            }

            if (newPassword.length < 8) {
                alert(
                    'Le nouveau mot de passe doit contenir au moins 8 caractères.'
                );
                return;
            }

            if (newPassword !== confirmPassword) {
                alert('Les deux nouveaux mots de passe ne correspondent pas.');
                return;
            }

            if (currentPassword === newPassword) {
                alert(
                    "Le nouveau mot de passe doit être différent de l'ancien."
                );
                return;
            }

            alert(
                'Vérification réussie. La modification réelle du mot de passe nécessite une connexion à la base de données.'
            );

            passwordForm.reset();
        });
    }
});

/* =========================================
   KinCommune
   GESTION DES PARAMETRES ADMINISTRATEUR
========================================= */

/* =========================================
   1. AFFICHAGE DES MESSAGES
========================================= */

function afficherMessage(formulaire, message, type) {
    let ancienMessage = formulaire.querySelector('.form-message');

    if (ancienMessage) {
        ancienMessage.remove();
    }

    let messageElement = document.createElement('div');

    messageElement.className = 'form-message';
    messageElement.textContent = message;

    messageElement.style.padding = '12px';
    messageElement.style.marginTop = '15px';
    messageElement.style.borderRadius = '8px';
    messageElement.style.fontSize = '14px';

    if (type === 'success') {
        messageElement.style.background = '#dcfce7';
        messageElement.style.color = '#166534';
    } else {
        messageElement.style.background = '#fee2e2';
        messageElement.style.color = '#991b1b';
    }

    formulaire.appendChild(messageElement);
}

/* =========================================
   2. INFORMATIONS DE LA PLATEFORME
========================================= */

const platformForm = document.getElementById('platformSettingsForm');

if (platformForm) {
    const platformName = document.getElementById('platformName');
    const platformDescription = document.getElementById('platformDescription');
    const platformEmail = document.getElementById('platformEmail');
    const platformPhone = document.getElementById('platformPhone');

    // Charger les informations enregistrées

    const savedPlatform = JSON.parse(
        localStorage.getItem('KinCommunePlatform')
    );

    if (savedPlatform) {
        platformName.value = savedPlatform.name || '';
        platformDescription.value = savedPlatform.description || '';
        platformEmail.value = savedPlatform.email || '';
        platformPhone.value = savedPlatform.phone || '';
    }

    // Enregistrer les modifications

    platformForm.addEventListener('submit', function (event) {
        event.preventDefault();

        if (!platformForm.checkValidity()) {
            platformForm.reportValidity();
            return;
        }

        const platformData = {
            name: platformName.value.trim(),
            description: platformDescription.value.trim(),
            email: platformEmail.value.trim(),
            phone: platformPhone.value.trim(),
        };

        localStorage.setItem(
            'KinCommunePlatform',
            JSON.stringify(platformData)
        );

        afficherMessage(
            platformForm,
            'Les informations de la plateforme ont été enregistrées avec succès !',
            'success'
        );
    });
}

/* =========================================
   3. COMPTE ADMINISTRATEUR
========================================= */

const adminAccountForm = document.getElementById('adminAccountForm');

if (adminAccountForm) {
    const adminName = document.getElementById('adminName');
    const adminEmail = document.getElementById('adminEmail');

    // Charger les informations enregistrées

    const savedAdmin = JSON.parse(localStorage.getItem('KinCommuneAdmin'));

    if (savedAdmin) {
        adminName.value = savedAdmin.name || '';
        adminEmail.value = savedAdmin.email || '';
    }

    // Modifier le compte

    adminAccountForm.addEventListener('submit', function (event) {
        event.preventDefault();

        if (!adminAccountForm.checkValidity()) {
            adminAccountForm.reportValidity();
            return;
        }

        const adminData = {
            name: adminName.value.trim(),
            email: adminEmail.value.trim(),
        };

        localStorage.setItem('KinCommuneAdmin', JSON.stringify(adminData));

        afficherMessage(
            adminAccountForm,
            'Le compte administrateur a été mis à jour avec succès !',
            'success'
        );
    });
}

/* =========================================
   4. SECURITE - MOT DE PASSE
========================================= */

const passwordForm = document.getElementById('adminPasswordForm');

if (passwordForm) {
    const currentPassword = document.getElementById('currentPassword');
    const newPassword = document.getElementById('newPassword');
    const confirmPassword = document.getElementById('confirmPassword');

    passwordForm.addEventListener('submit', function (event) {
        event.preventDefault();

        if (!passwordForm.checkValidity()) {
            passwordForm.reportValidity();
            return;
        }

        // Vérifier la longueur du nouveau mot de passe

        if (newPassword.value.length < 8) {
            afficherMessage(
                passwordForm,
                'Le nouveau mot de passe doit contenir au moins 8 caractères.',
                'error'
            );

            return;
        }

        // Vérifier la confirmation

        if (newPassword.value !== confirmPassword.value) {
            afficherMessage(
                passwordForm,
                'Les deux nouveaux mots de passe ne correspondent pas.',
                'error'
            );

            return;
        }

        // Simulation en attendant le backend PHP

        afficherMessage(
            passwordForm,
            'Les vérifications sont réussies. Le changement définitif du mot de passe sera activé avec PHP et MySQL.',
            'success'
        );

        // Vider les champs

        passwordForm.reset();
    });
}

// ========================================
// SUPPRESSION DES DOCUMENTS DEPUIS MYSQL
// ========================================

// ========================================
// SUPPRESSION DES DOCUMENTS DEPUIS MYSQL
// ========================================

function initialiserSuppressionDocuments() {
    const tbody = document.getElementById('documentsBody');

    if (!tbody) {
        return;
    }

    // Événement délégué : fonctionne avec les lignes dynamiques
    tbody.addEventListener('click', async function (event) {
        const bouton = event.target.closest('.delete-document');

        if (!bouton) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const ligne = bouton.closest('tr');

        if (!ligne) {
            return;
        }

        // Récupération des informations du document
        const id = ligne.dataset.id;

        const nomDocument = ligne.cells[1]
            ? ligne.cells[1].textContent.trim()
            : 'ce document';

        // Vérification dans la console
        console.log('ID envoyé pour suppression :', id);
        console.log('Nom du document :', nomDocument);

        if (!id) {
            alert('Impossible de supprimer : identifiant introuvable.');
            return;
        }

        // Confirmation de suppression
        const confirmation = window.confirm(
            'Voulez-vous vraiment supprimer le document "' + nomDocument + '" ?'
        );

        if (!confirmation) {
            return;
        }

        try {
            bouton.disabled = true;
            bouton.textContent = 'Suppression...';

            const formData = new FormData();
            formData.append('id', id);

            const response = await fetch(
                '../../backend/documents/supprimer.php',
                {
                    method: 'POST',
                    body: formData,
                }
            );

            const resultat = await response.json();

            if (!response.ok || !resultat.success) {
                throw new Error(
                    resultat.message ||
                        'Erreur lors de la suppression du document.'
                );
            }

            alert(resultat.message);

            // Recharge les documents depuis MySQL
            await chargerDocuments();
        } catch (error) {
            console.error('Erreur de suppression :', error);

            alert(error.message || 'Une erreur est survenue.');

            bouton.disabled = false;
            bouton.textContent = 'Supprimer';
        }
    });

    console.log('Suppression dynamique des documents initialisée.');
}

// Initialisation unique
if (document.readyState === 'loading') {
    document.addEventListener(
        'DOMContentLoaded',
        initialiserSuppressionDocuments
    );
} else {
    initialiserSuppressionDocuments();
}

// ========================================
// CHARGEMENT DES DOCUMENTS DEPUIS MYSQL
// ========================================

async function chargerDocuments() {
    const tableau = document.getElementById('documentsTable');
    const tbody = document.getElementById('documentsBody');
    const compteur = document.getElementById('documentsCount');
    const messageVide = document.getElementById('noDocumentsResult');

    if (!tableau || !tbody) {
        return;
    }

    try {
        const response = await fetch('../../backend/documents/lister.php');

        if (!response.ok) {
            throw new Error('Erreur HTTP : ' + response.status);
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.documents)) {
            throw new Error('Les données reçues sont incorrectes.');
        }

        actualiserStatistiquesDocuments(data.documents);
        // Vider le tableau avant de le remplir
        tbody.innerHTML = '';

        // Ajouter chaque document reçu depuis MySQL
        data.documents.forEach(function (doc) {
            const ligne = document.createElement('tr');

            // Vérifier que l'identifiant est valide
            ligne.dataset.id = String(doc.id);
            ligne.dataset.status = doc.statut;

            ligne.innerHTML = `
                <td>${doc.reference_document}</td>
                <td>${doc.nom}</td>
                <td>${doc.categorie}</td>
                <td>${Number(doc.frais).toLocaleString('fr-FR')}</td>

                <td>
                    <span class="status-badge ${
                        doc.statut === 'actif'
                            ? 'status-active'
                            : 'status-suspended'
                    }">
                        ${doc.statut === 'actif' ? 'Actif' : 'Désactivé'}
                    </span>
                </td>

                <td>
                    <button
                        type="button"
                        class="document-edit-button">
                        Modifier
                    </button>

                    <button
                        type="button"
                        class="delete-document">
                        Supprimer
                    </button>
                </td>
            `;

            // Ajouter la ligne au tableau
            tbody.appendChild(ligne);

            // Vérification de l'identifiant en console
            console.log(
                'Document affiché :',
                doc.nom,
                '| ID MySQL :',
                ligne.dataset.id
            );
        });

        // Actualiser le compteur
        if (compteur) {
            compteur.textContent = data.documents.length;
        }

        // Afficher le message si aucun document
        if (messageVide) {
            messageVide.hidden = data.documents.length > 0;
        }

        console.log('Documents chargés avec succès :', data.documents.length);
        if (typeof window.filterDocuments === 'function') {
            window.filterDocuments();
        }
    } catch (error) {
        console.error('Erreur de chargement des documents :', error);

        if (messageVide) {
            messageVide.hidden = false;
            messageVide.textContent =
                'Erreur lors du chargement des documents.';
        }
    }
}

// ========================================
// INITIALISATION DU CHARGEMENT
// ========================================

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', chargerDocuments);
} else {
    chargerDocuments();
}

document.addEventListener('DOMContentLoaded', function () {
    initialiserSuppressionDocuments();
});

// ========================================
// STATISTIQUES DYNAMIQUES DES DOCUMENTS
// ========================================

function actualiserStatistiquesDocuments(documents) {
    const totalElement = document.getElementById('statTotalDocuments');
    const actifsElement = document.getElementById('statDocumentsActifs');
    const desactivesElement = document.getElementById(
        'statDocumentsDesactives'
    );

    if (!totalElement || !actifsElement || !desactivesElement) {
        return;
    }

    const total = documents.length;

    const actifs = documents.filter(function (doc) {
        return doc.statut === 'actif';
    }).length;

    const desactives = documents.filter(function (doc) {
        return doc.statut === 'desactive';
    }).length;

    totalElement.textContent = total;
    actifsElement.textContent = actifs;
    desactivesElement.textContent = desactives;

    console.log('Statistiques actualisées :', {
        total: total,
        actifs: actifs,
        desactives: desactives,
    });
}
