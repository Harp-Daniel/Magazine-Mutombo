/**
 * Compresse une image côté client avant l'upload
 * @param {File} file - Fichier image à compresser
 * @param {Object} options - Options de compression
 * @returns {Promise<File>} - Image compressée
 */
export async function compressImage(file, options = {}) {
    const {
        maxWidth = 1200,
        maxHeight = 1200,
        quality = 0.85,
        maxSizeMB = 2
    } = options;

    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            const img = new Image();

            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                // Calculer les nouvelles dimensions en conservant le ratio
                if (width > height) {
                    if (width > maxWidth) {
                        height = Math.round((height * maxWidth) / width);
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width = Math.round((width * maxHeight) / height);
                        height = maxHeight;
                    }
                }

                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // Convertir en blob
                canvas.toBlob(
                    (blob) => {
                        if (!blob) {
                            reject(new Error('Erreur lors de la compression'));
                            return;
                        }

                        // Vérifier la taille
                        const sizeMB = blob.size / 1024 / 1024;
                        if (sizeMB > maxSizeMB) {
                            // Réduire la qualité si trop gros
                            const newQuality = quality * (maxSizeMB / sizeMB);
                            canvas.toBlob(
                                (newBlob) => {
                                    const compressedFile = new File([newBlob], file.name, {
                                        type: 'image/jpeg',
                                        lastModified: Date.now()
                                    });
                                    resolve(compressedFile);
                                },
                                'image/jpeg',
                                newQuality
                            );
                        } else {
                            const compressedFile = new File([blob], file.name, {
                                type: 'image/jpeg',
                                lastModified: Date.now()
                            });
                            resolve(compressedFile);
                        }
                    },
                    'image/jpeg',
                    quality
                );
            };

            img.onerror = () => {
                reject(new Error('Erreur lors du chargement de l\'image'));
            };

            img.src = e.target.result;
        };

        reader.onerror = () => {
            reject(new Error('Erreur lors de la lecture du fichier'));
        };

        reader.readAsDataURL(file);
    });
}

/**
 * Valide un fichier image
 * @param {File} file - Fichier à valider
 * @param {Object} options - Options de validation
 * @returns {Object} - {valid: boolean, error: string}
 */
export function validateImageFile(file, options = {}) {
    const {
        maxSizeMB = 50,
        allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    } = options;

    if (!file) {
        return { valid: false, error: 'Aucun fichier sélectionné' };
    }

    if (!allowedTypes.includes(file.type)) {
        return { valid: false, error: 'Type de fichier non autorisé. Utilisez JPEG, PNG, GIF ou WebP.' };
    }

    const sizeMB = file.size / 1024 / 1024;
    if (sizeMB > maxSizeMB) {
        return { valid: false, error: `Le fichier est trop volumineux (${sizeMB.toFixed(2)}MB). Maximum: ${maxSizeMB}MB` };
    }

    return { valid: true };
}

/**
 * Génère un aperçu d'une image
 * @param {File} file - Fichier image
 * @returns {Promise<string>} - URL de l'aperçu
 */
export function generateImagePreview(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            resolve(e.target.result);
        };

        reader.onerror = () => {
            reject(new Error('Erreur lors de la génération de l\'aperçu'));
        };

        reader.readAsDataURL(file);
    });
}
