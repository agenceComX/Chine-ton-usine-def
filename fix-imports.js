#!/usr/bin/env node

/**
 * Script pour corriger tous les problèmes d'imports et de syntaxe
 */

const fs = require('fs');
const path = require('path');

function findAllTsxFiles(dir) {
    const files = [];
    const items = fs.readdirSync(dir, { withFileTypes: true });

    for (const item of items) {
        if (item.isDirectory() && !item.name.startsWith('.') && item.name !== 'node_modules') {
            files.push(...findAllTsxFiles(path.join(dir, item.name)));
        } else if (item.isFile() && (item.name.endsWith('.tsx') || item.name.endsWith('.ts'))) {
            files.push(path.join(dir, item.name));
        }
    }

    return files;
}

function fixImportDuplicates(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let hasChanges = false;

    console.log(`🔍 Vérification: ${path.basename(filePath)}`);

    // 1. Supprimer les imports dupliqués de useLanguage
    const useLanguageImportRegex = /import\s*\{\s*useLanguage\s*\}\s*from\s*['"][^'"]*['"];\s*/g;
    const useLanguageMatches = content.match(useLanguageImportRegex);

    if (useLanguageMatches && useLanguageMatches.length > 1) {
        console.log(`  ❌ ${useLanguageMatches.length} imports dupliqués de useLanguage trouvés`);

        // Garder seulement le premier import
        const firstImport = useLanguageMatches[0];
        content = content.replace(useLanguageImportRegex, '');

        // Réinsérer le premier import après les autres imports
        const importSection = content.split('\n').findIndex(line => line.trim().startsWith('import'));
        if (importSection !== -1) {
            const lines = content.split('\n');
            let lastImportIndex = importSection;

            // Trouver la dernière ligne d'import
            for (let i = importSection; i < lines.length; i++) {
                if (lines[i].trim().startsWith('import')) {
                    lastImportIndex = i;
                } else if (lines[i].trim() === '') {
                    continue;
                } else {
                    break;
                }
            }

            // Insérer après le dernier import
            lines.splice(lastImportIndex + 1, 0, firstImport.trim());
            content = lines.join('\n');
        }

        hasChanges = true;
        console.log(`  ✅ Imports dupliqués supprimés`);
    }

    // 2. Supprimer les déclarations dupliquées de const { t } = useLanguage()
    const useLanguageHookRegex = /const\s*\{\s*t\s*\}\s*=\s*useLanguage\(\);\s*/g;
    const hookMatches = content.match(useLanguageHookRegex);

    if (hookMatches && hookMatches.length > 1) {
        console.log(`  ❌ ${hookMatches.length} déclarations dupliquées de useLanguage() trouvées`);

        // Garder seulement la première déclaration
        let firstFound = false;
        content = content.replace(useLanguageHookRegex, (match) => {
            if (!firstFound) {
                firstFound = true;
                return match;
            }
            return '';
        });

        hasChanges = true;
        console.log(`  ✅ Déclarations dupliquées supprimées`);
    }

    // 3. Corriger les imports malformés (par exemple les espaces en trop)
    content = content.replace(/import\s+\{\s+([^}]+)\s+\}\s+from\s+(['"][^'"]+['"])/g,
        (match, imports, path) => {
            const cleanedImports = imports.split(',').map(imp => imp.trim()).join(', ');
            return `import { ${cleanedImports} } from ${path}`;
        });

    // 4. Supprimer les lignes vides multiples
    content = content.replace(/\n\s*\n\s*\n/g, '\n\n');

    // 5. Assurer qu'il y a une ligne vide après les imports
    const lines = content.split('\n');
    let lastImportLine = -1;

    for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim().startsWith('import')) {
            lastImportLine = i;
        }
    }

    if (lastImportLine !== -1 && lastImportLine < lines.length - 1) {
        if (lines[lastImportLine + 1].trim() !== '') {
            lines.splice(lastImportLine + 1, 0, '');
            content = lines.join('\n');
            hasChanges = true;
        }
    }

    if (hasChanges) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`  💾 Fichier corrigé et sauvegardé`);
    } else {
        console.log(`  ✅ Aucun problème trouvé`);
    }

    return hasChanges;
}

async function main() {
    console.log('🔧 === CORRECTION DES PROBLÈMES D\'IMPORTS === 🔧\n');

    const srcDir = path.join(process.cwd(), 'src');
    if (!fs.existsSync(srcDir)) {
        console.error('❌ Répertoire src/ non trouvé');
        return;
    }

    const tsxFiles = findAllTsxFiles(srcDir);
    console.log(`📂 ${tsxFiles.length} fichiers TypeScript trouvés\n`);

    let totalFixed = 0;

    for (const filePath of tsxFiles) {
        try {
            const wasFixed = fixImportDuplicates(filePath);
            if (wasFixed) {
                totalFixed++;
            }
        } catch (error) {
            console.error(`❌ Erreur avec ${path.basename(filePath)}:`, error.message);
        }
    }

    console.log(`\n🎉 === RÉSULTATS === 🎉`);
    console.log(`✅ ${totalFixed} fichier(s) corrigé(s)`);
    console.log(`📊 ${tsxFiles.length - totalFixed} fichier(s) sans problème`);

    if (totalFixed > 0) {
        console.log(`\n📋 === PROCHAINES ÉTAPES === 📋`);
        console.log(`1. Redémarrer votre serveur de développement`);
        console.log(`2. Vérifier que l'application compile sans erreur`);
        console.log(`3. Tester les fonctionnalités affectées`);
    }
}

main().catch(console.error);
