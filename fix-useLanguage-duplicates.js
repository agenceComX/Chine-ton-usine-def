#!/usr/bin/env node

/**
 * Script de correction rapide pour les imports dupliqués de useLanguage
 */

const fs = require('fs');
const path = require('path');

function findAllFiles(dir, extension = '.tsx') {
    const files = [];

    try {
        const items = fs.readdirSync(dir, { withFileTypes: true });

        for (const item of items) {
            if (item.isDirectory() && !item.name.startsWith('.') && item.name !== 'node_modules') {
                files.push(...findAllFiles(path.join(dir, item.name), extension));
            } else if (item.isFile() && (item.name.endsWith('.tsx') || item.name.endsWith('.ts'))) {
                files.push(path.join(dir, item.name));
            }
        }
    } catch (error) {
        console.error(`Erreur lors du scan de ${dir}:`, error.message);
    }

    return files;
}

function fixFile(filePath) {
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        const fileName = path.basename(filePath);
        let hasChanges = false;

        console.log(`🔍 Vérification: ${fileName}`);

        // 1. Supprimer les imports dupliqués de useLanguage
        const useLanguageImports = content.match(/import\s*\{\s*useLanguage\s*\}\s*from\s*['"][^'"]*['"];\s*/g);

        if (useLanguageImports && useLanguageImports.length > 1) {
            console.log(`  ❌ ${useLanguageImports.length} imports dupliqués trouvés`);

            // Garder seulement le premier import
            const firstImport = useLanguageImports[0];
            content = content.replace(/import\s*\{\s*useLanguage\s*\}\s*from\s*['"][^'"]*['"];\s*/g, '');

            // Trouver où réinsérer l'import
            const lines = content.split('\n');
            let insertIndex = 0;

            // Trouver la dernière ligne d'import
            for (let i = 0; i < lines.length; i++) {
                if (lines[i].trim().startsWith('import')) {
                    insertIndex = i;
                } else if (lines[i].trim() === '') {
                    continue;
                } else {
                    break;
                }
            }

            // Insérer l'import après la dernière ligne d'import
            lines.splice(insertIndex + 1, 0, firstImport.trim());
            content = lines.join('\n');
            hasChanges = true;

            console.log(`  ✅ Imports dupliqués corrigés`);
        }

        // 2. Supprimer les points-virgules orphelins
        const linesWithOrphanSemicolon = content.split('\n').map((line, index) => {
            if (line.trim() === ';' && index > 0) {
                return { line, index, isOrphan: true };
            }
            return { line, index, isOrphan: false };
        });

        const orphanSemicolons = linesWithOrphanSemicolon.filter(l => l.isOrphan);
        if (orphanSemicolons.length > 0) {
            console.log(`  ❌ ${orphanSemicolons.length} point(s)-virgule(s) orphelin(s) trouvé(s)`);

            const lines = content.split('\n');
            // Supprimer les lignes avec seulement un point-virgule
            const cleanedLines = lines.filter(line => line.trim() !== ';');
            content = cleanedLines.join('\n');
            hasChanges = true;

            console.log(`  ✅ Points-virgules orphelins supprimés`);
        }

        // 3. Supprimer les déclarations dupliquées de useLanguage()
        const useLanguageDeclarations = content.match(/const\s*\{\s*[^}]*\}\s*=\s*useLanguage\(\);/g);
        if (useLanguageDeclarations && useLanguageDeclarations.length > 1) {
            console.log(`  ❌ ${useLanguageDeclarations.length} déclarations dupliquées trouvées`);

            let firstFound = false;
            content = content.replace(/const\s*\{\s*[^}]*\}\s*=\s*useLanguage\(\);/g, (match) => {
                if (!firstFound) {
                    firstFound = true;
                    return match;
                }
                return '';
            });
            hasChanges = true;

            console.log(`  ✅ Déclarations dupliquées supprimées`);
        }

        // 4. Nettoyer les lignes vides multiples
        content = content.replace(/\n\s*\n\s*\n/g, '\n\n');

        if (hasChanges) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`  💾 Fichier sauvegardé`);
        } else {
            console.log(`  ✅ Aucun problème trouvé`);
        }

        return hasChanges;

    } catch (error) {
        console.error(`❌ Erreur avec ${path.basename(filePath)}:`, error.message);
        return false;
    }
}

console.log('🔧 === CORRECTION RAPIDE === 🔧\n');

const srcDir = path.join(process.cwd(), 'src');
if (!fs.existsSync(srcDir)) {
    console.error('❌ Répertoire src/ non trouvé');
    process.exit(1);
}

const files = findAllFiles(srcDir);
console.log(`📂 ${files.length} fichiers trouvés\n`);

let totalFixed = 0;

for (const filePath of files) {
    if (fixFile(filePath)) {
        totalFixed++;
    }
}

console.log(`\n🎉 === RÉSULTATS === 🎉`);
console.log(`✅ ${totalFixed} fichier(s) corrigé(s)`);
console.log(`📊 ${files.length - totalFixed} fichier(s) sans problème`);

if (totalFixed > 0) {
    console.log(`\n📋 Redémarrez votre serveur de développement pour voir les changements`);
}
