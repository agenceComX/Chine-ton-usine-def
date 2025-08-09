#!/usr/bin/env node

/**
 * Script final pour corriger tous les problèmes d'imports et démarrer l'application
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function findAllTsxFiles(dir) {
    const files = [];
    try {
        const items = fs.readdirSync(dir, { withFileTypes: true });

        for (const item of items) {
            if (item.isDirectory() && !item.name.startsWith('.') && item.name !== 'node_modules') {
                files.push(...findAllTsxFiles(path.join(dir, item.name)));
            } else if (item.isFile() && (item.name.endsWith('.tsx') || item.name.endsWith('.ts'))) {
                files.push(path.join(dir, item.name));
            }
        }
    } catch (error) {
        console.error(`Erreur lors de la lecture du répertoire ${dir}:`, error.message);
    }

    return files;
}

function fixAllImportProblems(filePath) {
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        let hasChanges = false;
        const fileName = path.basename(filePath);

        console.log(`🔍 Vérification: ${fileName}`);

        // 1. Corriger les imports dupliqués de useLanguage
        const useLanguageImportRegex = /import\s*\{\s*useLanguage\s*\}\s*from\s*['"][^'"]*LanguageContext['"];\s*/g;
        const useLanguageMatches = content.match(useLanguageImportRegex);

        if (useLanguageMatches && useLanguageMatches.length > 1) {
            console.log(`  ❌ ${useLanguageMatches.length} imports dupliqués de useLanguage`);

            // Garder seulement le premier import
            const firstImport = useLanguageMatches[0];
            content = content.replace(useLanguageImportRegex, '');

            // Réinsérer après les autres imports React
            const lines = content.split('\n');
            let insertIndex = -1;

            for (let i = 0; i < lines.length; i++) {
                if (lines[i].trim().startsWith('import React') ||
                    lines[i].trim().startsWith('import {') && lines[i].includes('react')) {
                    insertIndex = i;
                } else if (lines[i].trim().startsWith('import') &&
                    !lines[i].includes('react') &&
                    !lines[i].includes('lucide') &&
                    insertIndex === -1) {
                    insertIndex = i - 1;
                    break;
                }
            }

            if (insertIndex !== -1) {
                lines.splice(insertIndex + 1, 0, firstImport.trim());
                content = lines.join('\n');
                hasChanges = true;
                console.log(`  ✅ Imports dupliqués corrigés`);
            }
        }

        // 2. Corriger les déclarations dupliquées de const { t } = useLanguage()
        const useLanguageHookRegex = /const\s*\{\s*t[^}]*\}\s*=\s*useLanguage\(\);\s*/g;
        const hookMatches = content.match(useLanguageHookRegex);

        if (hookMatches && hookMatches.length > 1) {
            console.log(`  ❌ ${hookMatches.length} déclarations dupliquées de useLanguage()`);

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

        // 3. Supprimer les lignes vides multiples
        content = content.replace(/\n\s*\n\s*\n/g, '\n\n');

        // 4. Supprimer les points-virgules orphelins
        content = content.replace(/^\s*;\s*$/gm, '');

        // 5. Nettoyer les espaces en fin de ligne
        content = content.replace(/[ \t]+$/gm, '');

        if (hasChanges) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`  💾 Fichier corrigé et sauvegardé`);
        } else {
            console.log(`  ✅ Aucun problème trouvé`);
        }

        return hasChanges;
    } catch (error) {
        console.error(`❌ Erreur avec ${path.basename(filePath)}:`, error.message);
        return false;
    }
}

async function main() {
    console.log('🔧 === CORRECTION FINALE DE TOUS LES PROBLÈMES === 🔧\n');

    const srcDir = path.join(process.cwd(), 'src');
    if (!fs.existsSync(srcDir)) {
        console.error('❌ Répertoire src/ non trouvé');
        return;
    }

    const tsxFiles = findAllTsxFiles(srcDir);
    console.log(`📂 ${tsxFiles.length} fichiers TypeScript trouvés\n`);

    let totalFixed = 0;

    for (const filePath of tsxFiles) {
        const wasFixed = fixAllImportProblems(filePath);
        if (wasFixed) {
            totalFixed++;
        }
    }

    console.log(`\n🎉 === RÉSULTATS === 🎉`);
    console.log(`✅ ${totalFixed} fichier(s) corrigé(s)`);
    console.log(`📊 ${tsxFiles.length - totalFixed} fichier(s) sans problème`);

    // Tentative de démarrage du serveur de développement
    console.log(`\n🚀 === DÉMARRAGE DU SERVEUR === 🚀`);
    try {
        console.log('Tentative de démarrage du serveur de développement...');

        // Vérifier si package.json existe
        if (!fs.existsSync('package.json')) {
            console.error('❌ package.json non trouvé');
            return;
        }

        console.log('✅ Corrections terminées. Vous pouvez maintenant démarrer le serveur avec:');
        console.log('   npm run dev');
        console.log('\nOu si vous préférez:');
        console.log('   yarn dev');

    } catch (error) {
        console.error('❌ Erreur lors du démarrage:', error.message);
        console.log('\n📋 Veuillez démarrer manuellement avec: npm run dev');
    }
}

main().catch(console.error);
