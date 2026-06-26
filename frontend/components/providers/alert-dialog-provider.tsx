'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface AlertOptions {
  title?: string;
  description: string;
  confirmText?: string;
}

interface ConfirmOptions {
  title?: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

interface AlertDialogContextType {
  showAlert: (options: AlertOptions) => void;
  showConfirm: (options: ConfirmOptions) => void;
}

const AlertDialogContext = createContext<AlertDialogContextType | undefined>(undefined);

export function AlertDialogProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'alert' | 'confirm'>('alert');
  const [alertOptions, setAlertOptions] = useState<AlertOptions>({
    title: 'Alert',
    description: '',
    confirmText: 'OK',
  });
  const [confirmOptions, setConfirmOptions] = useState<ConfirmOptions>({
    title: 'Confirm',
    description: '',
    confirmText: 'OK',
    cancelText: 'Cancel',
    onConfirm: () => {},
    onCancel: () => {},
  });

  const showAlert = useCallback((options: AlertOptions) => {
    setDialogType('alert');
    setAlertOptions({
      title: options.title || 'Alert',
      description: options.description,
      confirmText: options.confirmText || 'OK',
    });
    setIsOpen(true);
  }, []);

  const showConfirm = useCallback((options: ConfirmOptions) => {
    setDialogType('confirm');
    setConfirmOptions({
      title: options.title || 'Confirm',
      description: options.description,
      confirmText: options.confirmText || 'OK',
      cancelText: options.cancelText || 'Cancel',
      onConfirm: options.onConfirm,
      onCancel: options.onCancel,
    });
    setIsOpen(true);
  }, []);

  const handleAlertClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleConfirmAction = useCallback(() => {
    confirmOptions.onConfirm();
    setIsOpen(false);
  }, [confirmOptions]);

  const handleCancelAction = useCallback(() => {
    if (confirmOptions.onCancel) {
      confirmOptions.onCancel();
    }
    setIsOpen(false);
  }, [confirmOptions]);

  return (
    <AlertDialogContext.Provider value={{ showAlert, showConfirm }}>
      {children}
      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {dialogType === 'alert' ? alertOptions.title : confirmOptions.title}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {dialogType === 'alert' ? alertOptions.description : confirmOptions.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {dialogType === 'confirm' && (
              <AlertDialogCancel onClick={handleCancelAction}>
                {confirmOptions.cancelText}
              </AlertDialogCancel>
            )}
            <AlertDialogAction onClick={dialogType === 'alert' ? handleAlertClose : handleConfirmAction}>
              {dialogType === 'alert' ? alertOptions.confirmText : confirmOptions.confirmText}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AlertDialogContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertDialogContext);
  if (!context) {
    throw new Error('useAlert must be used within AlertDialogProvider');
  }
  return context;
}
