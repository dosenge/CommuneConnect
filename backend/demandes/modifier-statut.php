
<?php

header('Content-Type: application/json; charset=utf-8');

require_once '../../config/database.php';

try {

    // Vérifier la méthode de la requête
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);

        echo json_encode([
            'success' => false,
            'message' => 'Méthode non autorisée.'
        ]);

        exit;
    }

    // Récupérer les données envoyées
    $id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT);
    $statut = $_POST['statut'] ?? '';
    $commentaire = trim($_POST['commentaire'] ?? '');

    // Vérifier l'identifiant
    if (!$id || $id <= 0) {
        throw new Exception('Identifiant de demande invalide.');
    }

    // Statuts autorisés
    $statutsAutorises = [
        'en_traitement',
        'approuvee',
        'rejetee'
    ];

    if (!in_array($statut, $statutsAutorises, true)) {
        throw new Exception('Statut de demande invalide.');
    }

    // Un motif est obligatoire en cas de rejet
    if ($statut === 'rejetee' && $commentaire === '') {
        throw new Exception('Veuillez fournir le motif du rejet.');
    }

    // Démarrer une transaction
    $pdo->beginTransaction();

    // Vérifier si la demande existe et récupérer son ancien statut
    $verification = $pdo->prepare("
        SELECT id, statut
        FROM demandes
        WHERE id = :id
        FOR UPDATE
    ");

    $verification->execute([
        ':id' => $id
    ]);

    $demande = $verification->fetch(PDO::FETCH_ASSOC);

    if (!$demande) {
        throw new Exception('Demande introuvable.');
    }

    $ancienStatut = $demande['statut'];

    // Modifier le statut et le commentaire administrateur
    $requete = $pdo->prepare("
        UPDATE demandes
        SET statut = :statut,
            commentaire_admin = :commentaire,
            date_modification = NOW()
        WHERE id = :id
    ");

    $requete->execute([
        ':statut' => $statut,
        ':commentaire' => $commentaire !== '' ? $commentaire : null,
        ':id' => $id
    ]);

    // Enregistrer la décision dans l'historique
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
            NULL,
            NOW()
        )
    ");

    $historique->execute([
        ':demande_id' => $id,
        ':ancien_statut' => $ancienStatut,
        ':nouveau_statut' => $statut,
        ':commentaire' => $commentaire !== '' ? $commentaire : null
    ]);

    // Valider les opérations
    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'La décision administrative et son historique ont été enregistrés avec succès.',
        'ancien_statut' => $ancienStatut,
        'statut' => $statut
    ]);
} catch (Exception $e) {

    // Annuler les opérations en cas d'erreur
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
