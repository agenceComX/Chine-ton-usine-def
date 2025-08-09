import React from 'react';
import SupplierSidebar from '../components/SupplierSidebar';

const SupplierLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Structure principale avec sidebar et contenu */}
      <div className="flex">
        <SupplierSidebar />
        <main className="flex-1 pl-6">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default SupplierLayout;
