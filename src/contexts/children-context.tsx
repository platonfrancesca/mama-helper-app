import {
  createChild as createChildApi,
  deleteChild as deleteChildApi,
  getAllChildren,
  updateChild as updateChildApi,
} from '@/services/child-api';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type Child = {
  id: number;
  name: string;
  dateOfBirth: string;
};

type ChildrenContextType = {
  children: Child[];
  loading: boolean;
  error: string | null;
  reloadChildren: () => Promise<void>;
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
  // true until the first load finishes, so screens don't show "empty" too early
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // useCallback keeps the same function between renders, so the effect runs once
  // State is set in the promise callbacks, after the request finishes
  const reloadChildren = useCallback(
    () =>
      getAllChildren()
        .then((list) => {
          setChildList(list);
          setError(null);
        })
        .catch((e) => {
          console.error('Error loading children:', e);
          setError(e instanceof Error ? e.message : 'Unknown error');
        })
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    reloadChildren();
  }, [reloadChildren]);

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
      value={{
        children: childList,
        loading,
        error,
        reloadChildren,
        addChild,
        updateChild,
        removeChild,
      }}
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
