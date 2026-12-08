
<?php

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../config/database.php';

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

            td.reference_document,
            td.nom AS nom_document,
            td.frais

        FROM demandes d

        INNER JOIN utilisateurs u
            ON d.citoyen_id = u.id

        INNER JOIN types_documents td
            ON d.type_document = td.id

        ORDER BY d.date_demande DESC
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute();

    $demandes = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'message' => 'Demandes récupérées avec succès.',
        'demandes' => $demandes
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de la récupération des demandes.'
    ], JSON_UNESCAPED_UNICODE);
}
