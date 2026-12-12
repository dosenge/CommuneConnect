
<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");

// Vérifier que le citoyen est connecté
if (
    !isset($_SESSION['utilisateur_id']) ||
    $_SESSION['utilisateur_role'] !== 'citoyen'
) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Vous devez être connecté en tant que citoyen."
    ]);

    exit;
}

// Vérifier la méthode HTTP
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Méthode non autorisée."
    ]);

    exit;
}

// Connexion à la base de données
require_once __DIR__ . "/../../config/database.php";

// Récupérer les informations du formulaire
$citoyen_id = $_SESSION['utilisateur_id'];

$commune = trim($_POST['commune'] ?? '');
$type_document = trim($_POST['documentType'] ?? '');
$motif = trim($_POST['requestReason'] ?? '');
$informations = trim($_POST['additionalInformation'] ?? '');

// Vérifier les champs obligatoires
if (
    empty($commune) ||
    empty($type_document) ||
    empty($motif)
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Veuillez remplir tous les champs obligatoires."
    ]);

    exit;
}

// Liste des documents autorisés
$documents_autorises = [
    "acte-naissance",
    "attestation-residence",
    "certificat-celibat",
    "attestation-perte",
    "certificat-vie",
    "composition-familiale"
];

// Vérifier le type de document
if (!in_array($type_document, $documents_autorises, true)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Type de document invalide."
    ]);

    exit;
}

// Vérifier la commune
$communes_autorisees = [
    "Gombe",
    "Barumbu",
    "Kinshasa",
    "Lingwala",
    "Kasa-Vubu",
    "Ngiri-Ngiri",
    "Kalamu",
    "Bandalungwa",
    "Selembao",
    "Bumbu",
    "Makala",
    "Ngaba",
    "Lemba",
    "Matete",
    "Limete",
    "Kisenso",
    "Mont-Ngafula",
    "Ndjili",
    "Kimbanseke",
    "Masina",
    "Nsele",
    "Maluku",
    "Ngaliema",
    "Kintambo"
];

if (!in_array($commune, $communes_autorisees, true)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Commune invalide."
    ]);

    exit;
}

// Configuration des fichiers
$extensions_autorisees = [
    "pdf",
    "jpg",
    "jpeg",
    "png"
];

$taille_max = 5 * 1024 * 1024;

$dossier_upload = __DIR__ . "/../../uploads/pieces_justificatives/";

// Création du dossier si nécessaire
if (!is_dir($dossier_upload)) {
    if (!mkdir($dossier_upload, 0755, true)) {
        http_response_code(500);

        echo json_encode([
            "success" => false,
            "message" => "Impossible de créer le dossier de stockage."
        ]);

        exit;
    }
}

// Préparer une référence unique
$reference = "CC-" . date("Ymd") . "-" . strtoupper(bin2hex(random_bytes(4)));

// Préparer le statut initial
$statut = "en_attente";

// Transaction SQL
try {

    $pdo->beginTransaction();

    // Enregistrer la demande
    $sql = "
        INSERT INTO demandes (
            reference,
            citoyen_id,
            type_document,
            motif,
            statut
        )
        VALUES (
            :reference,
            :citoyen_id,
            :type_document,
            :motif,
            :statut
        )
    ";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ":reference" => $reference,
        ":citoyen_id" => $citoyen_id,
        ":type_document" => $type_document,
        ":motif" => $motif,
        ":statut" => $statut
    ]);

    // Identifiant de la demande
    $demande_id = $pdo->lastInsertId();

    // Enregistrer les pièces justificatives
    if (
        isset($_FILES['supportingDocuments']) &&
        !empty($_FILES['supportingDocuments']['name'][0])
    ) {

        $nombre_fichiers = count($_FILES['supportingDocuments']['name']);

        // Maximum 5 fichiers
        if ($nombre_fichiers > 5) {
            throw new Exception("Vous ne pouvez envoyer que 5 fichiers maximum.");
        }

        for ($i = 0; $i < $nombre_fichiers; $i++) {

            $erreur = $_FILES['supportingDocuments']['error'][$i];

            if ($erreur !== UPLOAD_ERR_OK) {
                throw new Exception("Erreur lors de l'envoi d'un fichier.");
            }

            $nom_original = $_FILES['supportingDocuments']['name'][$i];

            $taille = $_FILES['supportingDocuments']['size'][$i];

            $fichier_temporaire = $_FILES['supportingDocuments']['tmp_name'][$i];

            // Vérifier la taille
            if ($taille > $taille_max) {
                throw new Exception("Un fichier dépasse la limite de 5 Mo.");
            }

            // Vérifier l'extension
            $extension = strtolower(
                pathinfo($nom_original, PATHINFO_EXTENSION)
            );

            if (!in_array($extension, $extensions_autorisees, true)) {
                throw new Exception("Format de fichier non autorisé.");
            }

            // Vérifier le type MIME réel
            $finfo = new finfo(FILEINFO_MIME_TYPE);
            $mime = $finfo->file($fichier_temporaire);

            $mime_autorises = [
                "pdf" => "application/pdf",
                "jpg" => "image/jpeg",
                "jpeg" => "image/jpeg",
                "png" => "image/png"
            ];

            if (
                !isset($mime_autorises[$extension]) ||
                $mime !== $mime_autorises[$extension]
            ) {
                throw new Exception("Le contenu d'un fichier est invalide.");
            }

            // Nom sécurisé et unique
            $nom_stockage = bin2hex(random_bytes(16)) . "." . $extension;

            $chemin_absolu = $dossier_upload . $nom_stockage;

            // Déplacer le fichier sur le serveur
            if (!move_uploaded_file($fichier_temporaire, $chemin_absolu)) {
                throw new Exception("Impossible d'enregistrer un fichier.");
            }

            // Chemin enregistré dans la base
            $chemin_bdd = "uploads/pieces_justificatives/" . $nom_stockage;

            // Enregistrer les informations du fichier
            $sql_fichier = "
                INSERT INTO pieces_justificatives (
                    demande_id,
                    nom_fichier,
                    chemin_fichier,
                    type_fichier,
                    taille_fichier
                )
                VALUES (
                    :demande_id,
                    :nom_fichier,
                    :chemin_fichier,
                    :type_fichier,
                    :taille_fichier
                )
            ";

            $stmt_fichier = $pdo->prepare($sql_fichier);

            $stmt_fichier->execute([
                ":demande_id" => $demande_id,
                ":nom_fichier" => $nom_original,
                ":chemin_fichier" => $chemin_bdd,
                ":type_fichier" => $mime,
                ":taille_fichier" => $taille
            ]);
        }
    }

    // Valider la transaction
    $pdo->commit();

    echo json_encode([
        "success" => true,
        "message" => "Votre demande a été enregistrée avec succès.",
        "reference" => $reference,
        "demande_id" => $demande_id
    ]);
} catch (Exception $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    // Nettoyer les fichiers déjà déposés en cas d'erreur
    if (isset($chemin_absolu) && file_exists($chemin_absolu)) {
        unlink($chemin_absolu);
    }

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
