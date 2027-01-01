import { create } from 'zustand';

interface Ui {
  isMenuOpen: boolean;
  dialog: 'shortcuts' | 'voices' | 'account' | null;
}
export const useUi = create<Ui>(() => ({ isMenuOpen: false, dialog: null }));

export const setMenuOpen = (isMenuOpen: boolean) => useUi.setState({ isMenuOpen });
export const openDialog = (dialog: Ui['dialog']) => useUi.setState({ dialog, isMenuOpen: false });
export const closeDialog = () => useUi.setState({ dialog: null });
