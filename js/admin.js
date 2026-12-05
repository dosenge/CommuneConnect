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

document.addEventListener('DOMContentLoaded', function () {
    const searchInput = document.getElementById('searchDocument');
    const statusFilter = document.getElementById('filterDocumentStatus');
    const resetButton = document.getElementById('resetDocumentFilters');
    const documentsTable = document.getElementById('documentsTable');
    const documentsCount = document.getElementById('documentsCount');
    const emptyMessage = document.getElementById('noDocumentsResult');

    // Vérifier que nous sommes sur la page des documents
    if (!documentsTable) return;

    const rows = Array.from(documentsTable.querySelectorAll('tbody tr'));

    // Fonction de recherche et de filtrage
    function filterDocuments() {
        const searchValue = searchInput.value.toLowerCase().trim();
        const selectedStatus = statusFilter.value;

        let visibleCount = 0;

        rows.forEach(function (row) {
            const rowText = row.textContent.toLowerCase();
            const rowStatus = row.dataset.status;

            const matchesSearch = rowText.includes(searchValue);

            const matchesStatus =
                selectedStatus === '' || rowStatus === selectedStatus;

            const isVisible = matchesSearch && matchesStatus;

            row.style.display = isVisible ? '' : 'none';

            if (isVisible) {
                visibleCount++;
            }
        });

        documentsCount.textContent = visibleCount;

        emptyMessage.hidden = visibleCount !== 0;
    }

    // Recherche
    searchInput.addEventListener('input', filterDocuments);

    // Filtrage par statut
    statusFilter.addEventListener('change', filterDocuments);

    // Réinitialisation
    resetButton.addEventListener('click', function () {
        searchInput.value = '';
        statusFilter.value = '';

        filterDocuments();
    });

    // Affichage initial
    filterDocuments();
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
        modal
            .querySelector('#documentForm')
            .addEventListener('submit', function (event) {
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

                const formattedFee = newFee.toLocaleString('fr-FR');

                if (isEditing) {
                    row.cells[1].textContent = newName;
                    row.cells[2].textContent = newCategory;
                    row.cells[3].textContent = formattedFee;

                    row.dataset.status = newStatus;

                    row.cells[4].innerHTML = `
                        <span class="status-badge ${
                            newStatus === 'actif'
                                ? 'status-active'
                                : 'status-suspended'
                        }">
                            ${newStatus === 'actif' ? 'Actif' : 'Désactivé'}
                        </span>
                    `;
                } else {
                    const newReference = 'DOC-' + String(Date.now()).slice(-6);

                    const newRow = document.createElement('tr');

                    newRow.dataset.status = newStatus;

                    newRow.innerHTML = `
                        <td>${newReference}</td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td>
                            <span class="status-badge ${
                                newStatus === 'actif'
                                    ? 'status-active'
                                    : 'status-suspended'
                            }">
                                ${newStatus === 'actif' ? 'Actif' : 'Désactivé'}
                            </span>
                        </td>
                        <td>
                            <button class="document-edit-button">
                                Modifier
                            </button>
                        </td>
                    `;

                    newRow.cells[1].textContent = newName;
                    newRow.cells[2].textContent = newCategory;
                    newRow.cells[3].textContent = formattedFee;

                    tbody.appendChild(newRow);
                }

                modal.remove();

                // Actualiser la recherche et les filtres
                const searchInput = document.getElementById('searchDocument');

                if (searchInput) {
                    searchInput.dispatchEvent(new Event('input'));
                }

                alert(
                    isEditing
                        ? 'Document modifié avec succès.'
                        : 'Document ajouté avec succès.'
                );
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
// SUPPRESSION DES DOCUMENTS
// ========================================

// ========================================
// SUPPRESSION DES DOCUMENTS
// ========================================

// ========================================
// SUPPRESSION DES DOCUMENTS
// ========================================

function initialiserSuppressionDocuments() {
    // ========================================
    // SUPPRESSION DES DOCUMENTS DEPUIS MYSQL
    // ========================================

    document.addEventListener('click', async function (event) {
        const bouton = event.target.closest('.delete-document');

        if (!bouton) return;

        event.preventDefault();

        const ligne = bouton.closest('tr');

        if (!ligne) return;

        const nomDocument = ligne.cells[1].textContent.trim();
        const idDocument = bouton.dataset.id;

        if (
            !confirm('Voulez-vous vraiment supprimer "' + nomDocument + '" ?')
        ) {
            return;
        }

        try {
            const formulaire = new FormData();
            formulaire.append('id', idDocument);

            const reponse = await fetch(
                '../../backend/documents/supprimer.php',
                {
                    method: 'POST',
                    body: formulaire,
                }
            );

            const resultat = await reponse.json();

            if (!resultat.success) {
                alert(resultat.message);
                return;
            }

            ligne.remove();

            const compteur = document.getElementById('documentsCount');

            if (compteur) {
                compteur.textContent =
                    document.querySelectorAll('#documentsBody tr').length;
            }

            alert('Document supprimé définitivement !');
        } catch (erreur) {
            console.error('Erreur de suppression :', erreur);
            alert('Impossible de supprimer le document.');
        }
    });
}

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

function chargerDocuments() {
    const tbody = document.getElementById('documentsBody');

    if (!tbody) return;

    fetch('../../backend/documents/lister.php')
        .then((response) => response.json())
        .then((data) => {
            if (!data.success) {
                alert('Erreur lors du chargement des documents.');
                return;
            }

            tbody.innerHTML = '';
            data.documents.forEach((doc) => {
                const ligne = document.createElement('tr');

                ligne.innerHTML = `
                    <td>${doc.reference_document}</td>
                    <td>${doc.nom}</td>
                    <td>${doc.categorie}</td>
                    <td>${Number(doc.frais).toLocaleString('fr-FR')} FC</td>
                    <td>
                        <span class="status-badge ${doc.statut}">
                            ${doc.statut}
                        </span>
                    </td>
                    <td>
                       <button
    type="button"
    class="document-edit-button"
    data-id="${doc.id}"
>
    Modifier
</button>
                        <button class="delete-document" data-id="${doc.id}">
                            Supprimer
                        </button>
                    </td>
                `;

                tbody.appendChild(ligne);
            });

            const compteur = document.getElementById('documentsCount');

            if (compteur) {
                compteur.textContent = data.documents.length;
            }

            console.log('Documents chargés depuis MySQL.');
        })
        .catch((error) => {
            console.error('Erreur :', error);
            alert('Impossible de charger les documents.');
        });
}

document.addEventListener('DOMContentLoaded', chargerDocuments);

// ==========================================
// MODIFIER UN DOCUMENT ADMINISTRATIF
// ==========================================

document.addEventListener('click', function (event) {
    const bouton = event.target.closest('.document-edit-button');

    if (!bouton) return;

    const ligne = bouton.closest('tr');
    const modal = document.getElementById('editDocumentModal');

    if (!ligne || !modal) return;

    document.getElementById('editDocumentId').value = bouton.dataset.id;

    document.getElementById('editDocumentReference').value =
        ligne.cells[0].textContent.trim();

    document.getElementById('editDocumentName').value =
        ligne.cells[1].textContent.trim();

    document.getElementById('editDocumentCategory').value =
        ligne.cells[2].textContent.trim();

    document.getElementById('editDocumentFees').value =
        ligne.cells[3].textContent.replace(/[^\d,.-]/g, '').replace(',', '.');

    document.getElementById('editDocumentStatus').value =
        ligne.cells[4].textContent.trim().toLowerCase();

    modal.hidden = false;
});
