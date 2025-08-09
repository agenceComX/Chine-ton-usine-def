#!/usr/bin/env node

/**
 * Vérification simple des erreurs courantes
 */

const fs = require('fs');
const path = require('path');

function checkFile(filePath) {
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        const fileName = path.basename(filePath);
        const issues = [];

        // 1. Vérifier les imports dupliqués
        const useLanguageImports = (content.match(/import.*useLanguage.*from/g) || []);
        if (useLanguageImports.length > 1) {
            issues.push(`${useLanguageImports.length} imports dupliqués de useLanguage`);
        }

        // 2. Vérifier les déclarations dupliquées
        const useLanguageDeclarations = (content.match(/const\s*\{\s*t\s*\}\s*=\s*useLanguage\(\)/g) || []);
        if (useLanguageDeclarations.length > 1) {
            issues.push(`${useLanguageDeclarations.length} déclarations dupliquées de useLanguage()`);
        }

        // 3. Vérifier les imports malformés
        const malformedImports = content.match(/import\s*\{\s*\}\s*from/g);
        if (malformedImports) {
            issues.push(`${malformedImports.length} imports vides`);
        }

        // 4. Vérifier les caractères non ASCII problématiques
        const nonAsciiChars = content.match(/[^\x00-\x7F]/g);
        if (nonAsciiChars && nonAsciiChars.length > 50) { // Ignorer quelques caractères UTF-8 normaux
            issues.push(`Caractères non-ASCII potentiellement problématiques`);
        }

        // 5. Vérifier les points-virgules manquants après imports
        const lines = content.split('\n');
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (line.startsWith('import') && line.includes('from') && !line.endsWith(';')) {
                issues.push(`Ligne ${i + 1}: Point-virgule manquant après import`);
                break; // Signaler seulement le premier
            }
        }

        return { fileName, issues };
    } catch (error) {
        return { fileName: path.basename(filePath), issues: [`Erreur de lecture: ${error.message}`] };
    }
}

function scanDirectory(dir) {
    const results = [];

    try {
        const items = fs.readdirSync(dir, { withFileTypes: true });

        for (const item of items) {
            if (item.isDirectory() && !item.name.startsWith('.') && item.name !== 'node_modules') {
                results.push(...scanDirectory(path.join(dir, item.name)));
            } else if (item.isFile() && (item.name.endsWith('.tsx') || item.name.endsWith('.ts'))) {
                results.push(checkFile(path.join(dir, item.name)));
            }
        }
    } catch (error) {
        console.error(`Erreur lors du scan de ${dir}:`, error.message);
    }

    return results;
}

console.log('🔍 === VÉRIFICATION DES FICHIERS === 🔍\n');

const srcDir = path.join(process.cwd(), 'src');
if (!fs.existsSync(srcDir)) {
    console.error('❌ Répertoire src/ non trouvé');
    process.exit(1);
}

const results = scanDirectory(srcDir);
const problemFiles = results.filter(r => r.issues.length > 0);

console.log(`📊 ${results.length} fichiers vérifiés`);
console.log(`❌ ${problemFiles.length} fichiers avec des problèmes\n`);

if (problemFiles.length > 0) {
    console.log('🚨 === PROBLÈMES TROUVÉS === 🚨\n');

    problemFiles.forEach(file => {
        console.log(`📁 ${file.fileName}:`);
        file.issues.forEach(issue => {
            console.log(`  ❌ ${issue}`);
        });
        console.log('');
    });

    console.log('🔧 === SOLUTIONS === 🔧');
    console.log('1. Corriger manuellement les imports dupliqués');
    console.log('2. Ajouter les points-virgules manquants');
    console.log('3. Supprimer les imports vides');
    console.log('4. Redémarrer le serveur de développement');
} else {
    console.log('✅ === AUCUN PROBLÈME TROUVÉ === ✅');
    console.log('Tous les fichiers semblent corrects !');
}

console.log(`\n📋 === FICHIERS VÉRIFIÉS === 📋`);
results.slice(0, 10).forEach(r => {
    const status = r.issues.length > 0 ? '❌' : '✅';
    console.log(`${status} ${r.fileName}`);
});

if (results.length > 10) {
    console.log(`... et ${results.length - 10} autres fichiers`);
}
