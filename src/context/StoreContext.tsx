import React, { createContext, useContext, useState, ReactNode } from "react";
import { Product, Sale, initialProducts, mockSales } from "@/lib/data";
import { FieldWork, mockFieldWork, ReturnForm } from "@/lib/fieldwork-data";

interface StoreContextType {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  sales: Sale[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
  addSale: (sale: Sale) => void;
  updateProduct: (product: Product) => void;
  addProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  fieldWorks: FieldWork[];
  setFieldWorks: React.Dispatch<React.SetStateAction<FieldWork[]>>;
  addReturnForm: (fieldWorkId: string, form: ReturnForm) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [sales, setSales] = useState<Sale[]>(mockSales);
  const [fieldWorks, setFieldWorks] = useState<FieldWork[]>(mockFieldWork);

  const addSale = (sale: Sale) => {
    setSales((prev) => [sale, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const item = sale.items.find((i) => i.productId === p.id);
        if (item) {
          return { ...p, quantity: Math.max(0, p.quantity - item.quantity) };
        }
        return p;
      })
    );
  };

  const updateProduct = (product: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
  };

  const addProduct = (product: Product) => {
    setProducts((prev) => [...prev, product]);
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const addReturnForm = (fieldWorkId: string, form: ReturnForm) => {
    setFieldWorks((prev) =>
      prev.map((fw) =>
        fw.id === fieldWorkId
          ? { ...fw, returnForms: [...(fw.returnForms || []), form] }
          : fw
      )
    );
  };

  return (
    <StoreContext.Provider
      value={{
        products, setProducts,
        sales, setSales,
        addSale, updateProduct, addProduct, deleteProduct,
        fieldWorks, setFieldWorks,
        addReturnForm,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider");
  return context;
}
