<?php

header('Content-Type: application/json; charset=utf-8');

require_once '../../config/database.php';

try {
    // Vérifier l'identifiant de la demande
    $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);

    if (!$id || $id <= 0) {
        throw new Exception('Identifiant de demande invalide.');
    }

    // Vérifier que la demande existe
    $verification = $pdo->prepare(
        "SELECT id FROM demandes WHERE id = :id"
    );

    $verification->execute([':id' => $id]);

    if (!$verification->fetch()) {
        throw new Exception('Demande introuvable.');
    }

    // Récupérer l'historique
    $requete = $pdo->prepare("
        SELECT
            ancien_statut,
            nouveau_statut,
            commentaire,
            administrateur_id,
            date_action
        FROM historique_demandes
        WHERE demande_id = :id
        ORDER BY date_action DESC, id DESC
    ");

    $requete->execute([':id' => $id]);

    $historique = $requete->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'historique' => $historique
    ]);
} catch (Exception $e) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
