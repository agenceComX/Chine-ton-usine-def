import React, { useState } from 'react';
import { X } from 'lucide-react';
import Button from './Button';
import Input from './Input';
import { Supplier } from '../services/supplierService';

interface CreateSupplierModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (supplierData: Omit<Supplier, 'id'>) => Promise<void>;
    loading?: boolean;
}

const CreateSupplierModal: React.FC<CreateSupplierModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    loading = false
}) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        location: '',
        address: '',
        specialties: '',
        description: '',
        website: '',
        businessLicense: ''
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Le nom est requis';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'L\'email est requis';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email invalide';
        }

        if (!formData.location.trim()) {
            newErrors.location = 'La localisation est requise';
        }

        if (!formData.specialties.trim()) {
            newErrors.specialties = 'Les spécialités sont requises';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            console.log('❌ Validation échouée');
            return;
        }

        try {
            console.log('🚀 Début de la création du fournisseur...');

            const supplierData: Omit<Supplier, 'id'> = {
                name: formData.name.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim() || undefined,
                location: formData.location.trim(),
                address: formData.address.trim() || undefined,
                specialties: formData.specialties.split(',').map(s => s.trim()).filter(s => s),
                description: formData.description.trim() || undefined,
                website: formData.website.trim() || undefined,
                businessLicense: formData.businessLicense.trim() || undefined,
                rating: 0,
                totalProducts: 0,
                totalOrders: 0,
                status: 'pending',
                joinedDate: new Date(),
                lastActivity: new Date()
            };

            console.log('📋 Données du fournisseur à créer:', supplierData);

            await onSubmit(supplierData);

            console.log('✅ Fournisseur créé avec succès dans le modal');

            // Reset form only after successful submission
            setFormData({
                name: '',
                email: '',
                phone: '',
                location: '',
                address: '',
                specialties: '',
                description: '',
                website: '',
                businessLicense: ''
            });
            setErrors({});

            // Le modal sera fermé par le parent (SuppliersPage) en cas de succès

        } catch (error) {
            console.error('❌ Erreur lors de la soumission dans le modal:', error);
            // Don't reset form on error, let user try again
            // Afficher l'erreur à l'utilisateur si possible
            if (error instanceof Error) {
                setErrors({ general: error.message });
            }
        }
    };

    const handleClose = () => {
        setFormData({
            name: '',
            email: '',
            phone: '',
            location: '',
            address: '',
            specialties: '',
            description: '',
            website: '',
            businessLicense: ''
        });
        setErrors({});
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={handleClose} />

                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-medium text-gray-900">
                                Créer un nouveau fournisseur
                            </h3>
                            <button
                                type="button"
                                className="text-gray-400 hover:text-gray-500"
                                onClick={handleClose}
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {errors.general && (
                                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                                    <p className="text-red-600 text-sm">{errors.general}</p>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Input
                                        label="Nom de l'entreprise *"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        error={errors.name}
                                        placeholder="Ex: Shanghai Electronics Co."
                                    />
                                </div>
                                <div>
                                    <Input
                                        label="Email *"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        error={errors.email}
                                        placeholder="contact@entreprise.com"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Input
                                        label="Téléphone"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="+86 xxx xxx xxxx"
                                    />
                                </div>
                                <div>
                                    <Input
                                        label="Localisation *"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        error={errors.location}
                                        placeholder="Shanghai, Chine"
                                    />
                                </div>
                            </div>

                            <div>
                                <Input
                                    label="Adresse complète"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Adresse détaillée de l'entreprise"
                                />
                            </div>

                            <div>
                                <Input
                                    label="Spécialités *"
                                    name="specialties"
                                    value={formData.specialties}
                                    onChange={handleChange}
                                    error={errors.specialties}
                                    placeholder="Électronique, Composants, Gadgets (séparées par des virgules)"
                                />
                                <p className="text-sm text-gray-500 mt-1">
                                    Séparez les spécialités par des virgules
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Description de l'entreprise et de ses activités..."
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Input
                                        label="Site web"
                                        name="website"
                                        value={formData.website}
                                        onChange={handleChange}
                                        placeholder="https://www.entreprise.com"
                                    />
                                </div>
                                <div>
                                    <Input
                                        label="Licence commerciale"
                                        name="businessLicense"
                                        value={formData.businessLicense}
                                        onChange={handleChange}
                                        placeholder="Numéro de licence"
                                    />
                                </div>
                            </div>
                        </form>
                    </div>

                    <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                        <Button
                            type="button"
                            onClick={handleSubmit}
                            loading={loading}
                            className="w-full sm:w-auto sm:ml-3"
                        >
                            Créer le fournisseur
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={handleClose}
                            disabled={loading}
                            className="mt-3 w-full sm:mt-0 sm:w-auto"
                        >
                            Annuler
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreateSupplierModal;
