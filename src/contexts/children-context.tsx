import {
  createChild as createChildApi,
  getAllChildren,
} from '@/app/services/child-api';
import { createContext, useContext, useEffect, useState } from 'react';

export type Child = {
  id: number;
  name: string;
  dateOfBirth: string;
};

type ChildrenContextType = {
  children: Child[];
  addChild: (child: Omit<Child, 'id'>) => Promise<Child>;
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

  return (
    <ChildrenContext.Provider
      value={{ children: childList, addChild }}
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
