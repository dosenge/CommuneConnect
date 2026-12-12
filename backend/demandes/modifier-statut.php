
<?php

// =====================================================
// COMMUNECONNECT
// MODIFICATION DU STATUT D'UNE DEMANDE
// =====================================================


// =====================================================
// 1. INITIALISATION
// =====================================================

session_start();

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../config/database.php';


// =====================================================
// 2. VÉRIFICATION DE LA MÉTHODE HTTP
// =====================================================

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée.'
    ]);

    exit;
}


// =====================================================
// 3. VÉRIFICATION DE LA SESSION ADMINISTRATEUR
// =====================================================

if (
    !isset($_SESSION['utilisateur_id']) ||
    !isset($_SESSION['utilisateur_role']) ||
    $_SESSION['utilisateur_role'] !== 'administrateur'
) {
    http_response_code(403);

    echo json_encode([
        'success' => false,
        'message' => 'Accès refusé. Vous devez être connecté en tant qu’administrateur.'
    ]);

    exit;
}

// Récupérer l'identifiant réel de l'administrateur
$administrateurId = (int) $_SESSION['utilisateur_id'];


// =====================================================
// 4. RÉCUPÉRATION DES DONNÉES
// =====================================================

$id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT);

$statut = $_POST['statut'] ?? '';

$commentaire = trim($_POST['commentaire'] ?? '');


// =====================================================
// 5. VALIDATION DES DONNÉES
// =====================================================

// Vérifier l'identifiant de la demande
if (!$id || $id <= 0) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Identifiant de demande invalide.'
    ]);

    exit;
}


// Vérifier les statuts autorisés
$statutsAutorises = [
    'en_traitement',
    'approuvee',
    'rejetee'
];

if (!in_array($statut, $statutsAutorises, true)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Statut de demande invalide.'
    ]);

    exit;
}


// Vérifier que le motif est obligatoire en cas de rejet
if ($statut === 'rejetee' && $commentaire === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Veuillez fournir le motif du rejet.'
    ]);

    exit;
}


// =====================================================
// 6. TRAITEMENT DE LA DEMANDE
// =====================================================

try {

    // -------------------------------------------------
    // 6.1 Démarrer une transaction SQL
    // -------------------------------------------------

    $pdo->beginTransaction();


    // -------------------------------------------------
    // 6.2 Vérifier la demande et récupérer son statut
    // -------------------------------------------------

    $verification = $pdo->prepare("
        SELECT
            id,
            statut
        FROM demandes
        WHERE id = :id
        FOR UPDATE
    ");

    $verification->execute([
        ':id' => $id
    ]);

    $demande = $verification->fetch(PDO::FETCH_ASSOC);


    // Vérifier si la demande existe
    if (!$demande) {
        throw new Exception('Demande introuvable.');
    }


    // Récupérer l'ancien statut
    $ancienStatut = $demande['statut'];


    // -------------------------------------------------
    // 6.3 Modifier le statut de la demande
    // -------------------------------------------------

    $requete = $pdo->prepare("
        UPDATE demandes
        SET
            statut = :statut,
            commentaire_admin = :commentaire,
            date_modification = NOW()
        WHERE id = :id
    ");

    $requete->execute([
        ':statut' => $statut,
        ':commentaire' => $commentaire !== '' ? $commentaire : null,
        ':id' => $id
    ]);


    // -------------------------------------------------
    // 6.4 Enregistrer l'action dans l'historique
    // -------------------------------------------------

    $historique = $pdo->prepare("
        INSERT INTO historique_demandes (
            demande_id,
            ancien_statut,
            nouveau_statut,
            commentaire,
            administrateur_id,
            date_action
        )
        VALUES (
            :demande_id,
            :ancien_statut,
            :nouveau_statut,
            :commentaire,
            :administrateur_id,
            NOW()
        )
    ");

    $historique->execute([
        ':demande_id' => $id,
        ':ancien_statut' => $ancienStatut,
        ':nouveau_statut' => $statut,
        ':commentaire' => $commentaire !== '' ? $commentaire : null,
        ':administrateur_id' => $administrateurId
    ]);


    // -------------------------------------------------
    // 6.5 Valider les opérations
    // -------------------------------------------------

    $pdo->commit();


    // =================================================
    // 7. RÉPONSE EN CAS DE SUCCÈS
    // =================================================

    echo json_encode([
        'success' => true,
        'message' => 'La décision administrative et son historique ont été enregistrés avec succès.',
        'ancien_statut' => $ancienStatut,
        'statut' => $statut,
        'administrateur_id' => $administrateurId
    ]);


    // =====================================================
    // 8. GESTION DES ERREURS
    // =====================================================

} catch (Exception $e) {

    // Annuler les opérations si nécessaire
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}

?>
