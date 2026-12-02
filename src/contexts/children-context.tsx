import {
  createChild as createChildApi,
  deleteChild as deleteChildApi,
  getAllChildren,
  updateChild as updateChildApi,
} from '@/services/child-api';
import { createContext, useContext, useEffect, useState } from 'react';

export type Child = {
  id: number;
  name: string;
  dateOfBirth: string;
};

type ChildrenContextType = {
  children: Child[];
  addChild: (child: Omit<Child, 'id'>) => Promise<Child>;
  updateChild: (id: number, child: Omit<Child, 'id'>) => Promise<Child>;
  removeChild: (id: number) => Promise<void>;
};

const ChildrenContext = createContext<ChildrenContextType | undefined>(
  undefined
);

export function ChildrenProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [childList, setChildList] = useState<Child[]>([]);

  useEffect(() => {
    const loadChildren = async () => {
      try {
        const savedChildren = await getAllChildren();
        setChildList(savedChildren);
      } catch (error) {
        console.error('Error loading children:', error);
      }
    };

    loadChildren();
  }, []);

  const addChild = async (child: Omit<Child, 'id'>) => {
    const savedChild = await createChildApi(child);

    setChildList((currentChildren) => [...currentChildren, savedChild]);

    return savedChild;
  };

  const updateChild = async (id: number, child: Omit<Child, 'id'>) => {
    const updatedChild = await updateChildApi(id, child);

    setChildList((currentChildren) =>
      currentChildren.map((c) => (c.id === id ? updatedChild : c))
    );

    return updatedChild;
  };

  const removeChild = async (id: number) => {
    await deleteChildApi(id);

    setChildList((currentChildren) =>
      currentChildren.filter((c) => c.id !== id)
    );
  };

  return (
    <ChildrenContext.Provider
      value={{ children: childList, addChild, updateChild, removeChild }}
    >
      {children}
    </ChildrenContext.Provider>
  );
}

export function useChildren() {
  const context = useContext(ChildrenContext);

  if (!context) {
    throw new Error('useChildren must be used inside ChildrenProvider');
  }

  return context;
}
