<?php

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../config/database.php';

// Récupérer l'identifiant de la demande dans l'URL
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);

if (!$id || $id <= 0) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Identifiant de demande invalide.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

try {
    $sql = "
        SELECT
            d.id,
            d.reference,
            d.citoyen_id,
            d.administrateur_id,
            d.type_document,
            d.motif,
            d.statut,
            d.commentaire_admin,
            d.date_demande,
            d.date_modification,

            u.nom,
            u.postnom,
            u.prenom,
            u.email,
            u.telephone,
            u.commune_id,
            u.quartier,
            u.adresse,

            td.reference_document,
            td.nom AS nom_document,
            td.categorie,
            td.frais

        FROM demandes d

        INNER JOIN utilisateurs u
            ON d.citoyen_id = u.id

        INNER JOIN types_documents td
            ON d.type_document = td.id

        WHERE d.id = :id

        LIMIT 1
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':id' => $id
    ]);

    $demande = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$demande) {
        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Demande introuvable.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    echo json_encode([
        'success' => true,
        'message' => 'Détails de la demande récupérés avec succès.',
        'demande' => $demande
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de la récupération des détails.'
    ], JSON_UNESCAPED_UNICODE);
}
