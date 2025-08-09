import SupplierService from './src/services/supplierService';

// Script pour créer des fournisseurs d'exemple
const createSampleSuppliers = async () => {
    try {
        console.log('🏭 Création de fournisseurs d\'exemple...');

        const sampleSuppliers = [
            {
                name: 'Shanghai Electronics Co.',
                email: 'contact@shanghai-electronics.com',
                phone: '+86 21 5555 0001',
                location: 'Shanghai, Chine',
                address: '123 Huangpu District, Shanghai, China',
                specialties: ['Électronique', 'Composants', 'Gadgets', 'Smartphones'],
                description: 'Leader en électronique grand public et composants industriels avec plus de 15 ans d\'expérience.',
                website: 'https://shanghai-electronics.com',
                businessLicense: 'SH-ELC-2024-001',
                rating: 4.8,
                totalProducts: 1247,
                totalOrders: 892,
                status: 'active' as const,
                joinedDate: new Date('2023-01-15'),
                lastActivity: new Date('2024-08-08')
            },
            {
                name: 'Guangzhou Textiles Ltd.',
                email: 'info@gz-textiles.com',
                phone: '+86 20 8888 0002',
                location: 'Guangzhou, Chine',
                address: '456 Tianhe District, Guangzhou, China',
                specialties: ['Textile', 'Vêtements', 'Mode', 'Tissus'],
                description: 'Fabricant textile spécialisé dans les vêtements de mode et les tissus techniques.',
                website: 'https://gz-textiles.com',
                businessLicense: 'GZ-TEX-2024-002',
                rating: 4.6,
                totalProducts: 856,
                totalOrders: 634,
                status: 'active' as const,
                joinedDate: new Date('2023-03-20'),
                lastActivity: new Date('2024-08-07')
            },
            {
                name: 'Beijing Machinery Works',
                email: 'sales@beijing-machinery.com',
                phone: '+86 10 6666 0003',
                location: 'Beijing, Chine',
                address: '789 Chaoyang District, Beijing, China',
                specialties: ['Machines', 'Outils', 'Industriel', 'Équipements'],
                description: 'Fabricant d\'équipements industriels et de machines spécialisées pour l\'industrie.',
                website: 'https://beijing-machinery.com',
                businessLicense: 'BJ-MAC-2024-003',
                rating: 4.9,
                totalProducts: 423,
                totalOrders: 178,
                status: 'pending' as const,
                joinedDate: new Date('2023-12-10'),
                lastActivity: new Date('2024-08-05')
            },
            {
                name: 'Shenzhen Beauty Products',
                email: 'hello@sz-beauty.com',
                phone: '+86 755 9999 0004',
                location: 'Shenzhen, Chine',
                address: '321 Nanshan District, Shenzhen, China',
                specialties: ['Beauté', 'Cosmétiques', 'Soins', 'Parfums'],
                description: 'Créateur de produits de beauté innovants et cosmétiques naturels.',
                website: 'https://sz-beauty.com',
                businessLicense: 'SZ-BEA-2024-004',
                rating: 4.4,
                totalProducts: 678,
                totalOrders: 445,
                status: 'active' as const,
                joinedDate: new Date('2023-06-05'),
                lastActivity: new Date('2024-08-06')
            },
            {
                name: 'Dongguan Furniture Factory',
                email: 'contact@dg-furniture.com',
                phone: '+86 769 7777 0005',
                location: 'Dongguan, Chine',
                address: '555 Industrial Zone, Dongguan, China',
                specialties: ['Mobilier', 'Décoration', 'Bois', 'Design'],
                description: 'Fabricant de mobilier moderne et solutions de décoration intérieure.',
                website: 'https://dg-furniture.com',
                businessLicense: 'DG-FUR-2024-005',
                rating: 4.7,
                totalProducts: 234,
                totalOrders: 89,
                status: 'active' as const,
                joinedDate: new Date('2023-09-15'),
                lastActivity: new Date('2024-08-04')
            }
        ];

        for (const supplier of sampleSuppliers) {
            try {
                const id = await SupplierService.createSupplier(supplier);
                console.log(`✅ Fournisseur créé: ${supplier.name} (ID: ${id})`);
            } catch (error) {
                console.error(`❌ Erreur pour ${supplier.name}:`, error);
            }
        }

        console.log('🎉 Tous les fournisseurs d\'exemple ont été créés !');

    } catch (error) {
        console.error('❌ Erreur générale:', error);
    }
};

// Exécuter le script
createSampleSuppliers();
