import { ChildForm } from '@/components/child-form';
import { Child, useChildren } from '@/contexts/children-context';
import { useRouter } from 'expo-router';

export default function AddChildScreen() {
  const { addChild } = useChildren();
  const router = useRouter();

  const handleSubmit = async (child: Omit<Child, 'id'>) => {
    await addChild(child);
    router.back();
  };

  return (
    <ChildForm
      heading="Add your little one 🌷"
      subtitle="Let’s create a profile for your child."
      submitLabel="Save Child"
      onSubmit={handleSubmit}
    />
  );
}
